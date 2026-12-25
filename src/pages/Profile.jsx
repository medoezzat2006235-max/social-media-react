import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import toast from 'react-hot-toast'
import { Link } from 'react-router-dom'
import { getMyProfile, uploadProfilePhoto } from '../api/auth'
import { getErrorMessage } from '../api/client'
import { getUserPosts } from '../api/posts'
import Avatar from '../components/Avatar'
import CreatePost from '../components/CreatePost'
import { EmptyState, ErrorState, PageLoader, PostSkeleton, Spinner } from '../components/Feedback'
import PostCard from '../components/PostCard'
import { formatDate } from '../utils/format'

function InfoItem({ label, value }) {
  return (
    <div className="rounded-xl bg-slate-50 px-4 py-3">
      <dt className="text-xs text-slate-500">{label}</dt>
      <dd className="mt-0.5 text-sm font-medium break-words text-slate-900">{value || '—'}</dd>
    </div>
  )
}

export default function Profile() {
  const queryClient = useQueryClient()

  const profileQuery = useQuery({ queryKey: ['me'], queryFn: getMyProfile })
  const user = profileQuery.data

  const postsQuery = useQuery({
    queryKey: ['user-posts', user?._id],
    queryFn: () => getUserPosts(user._id),
    enabled: Boolean(user?._id),
  })

  const photoMutation = useMutation({
    mutationFn: uploadProfilePhoto,
    onSuccess: () => {
      toast.success('Profile photo updated')
      queryClient.invalidateQueries({ queryKey: ['me'] })
      queryClient.invalidateQueries({ queryKey: ['posts'] })
      queryClient.invalidateQueries({ queryKey: ['user-posts'] })
    },
    onError: (error) => toast.error(getErrorMessage(error)),
  })

  function handlePhotoChange(event) {
    const file = event.target.files?.[0]
    event.target.value = ''
    if (!file) return
    if (!file.type.startsWith('image/')) return toast.error('Please choose an image file')
    if (file.size > 4 * 1024 * 1024) return toast.error('Image must be smaller than 4 MB')
    photoMutation.mutate(file)
  }

  if (profileQuery.isPending) return <PageLoader text="Loading profile..." />
  if (profileQuery.isError) return <ErrorState error={profileQuery.error} onRetry={profileQuery.refetch} />

  const posts = postsQuery.data || []

  return (
    <div className="space-y-5">
      <section className="card overflow-hidden">
        <div className="h-28 bg-gradient-to-r from-brand-500 to-brand-700" />
        <div className="px-6 pb-6">
          <div className="-mt-12 flex flex-wrap items-end justify-between gap-3">
            <div className="rounded-full border-4 border-white">
              <Avatar user={user} size="lg" />
            </div>
            <div className="flex gap-2">
              <label className="btn-ghost">
                {photoMutation.isPending ? <Spinner className="h-4 w-4" /> : '📷'}
                {photoMutation.isPending ? 'Uploading...' : 'Change photo'}
                <input
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={handlePhotoChange}
                  disabled={photoMutation.isPending}
                />
              </label>
              <Link to="/change-password" className="btn-ghost">
                Change password
              </Link>
            </div>
          </div>

          <h1 className="mt-3 text-xl font-bold text-slate-900">{user.name}</h1>
          {user.username && <p className="text-sm text-slate-500">@{user.username}</p>}

          <dl className="mt-5 grid gap-3 sm:grid-cols-2">
            <InfoItem label="Email" value={user.email} />
            <InfoItem label="Gender" value={user.gender === 'female' ? 'Female' : 'Male'} />
            <InfoItem label="Date of birth" value={formatDate(user.dateOfBirth)} />
            <InfoItem label="Joined" value={formatDate(user.createdAt)} />
          </dl>
        </div>
      </section>

      <CreatePost />

      <h2 className="px-1 text-lg font-bold text-slate-900">
        My posts {postsQuery.isSuccess && <span className="text-slate-400">({posts.length})</span>}
      </h2>

      {postsQuery.isPending && <PostSkeleton />}
      {postsQuery.isError && <ErrorState error={postsQuery.error} onRetry={postsQuery.refetch} />}
      {postsQuery.isSuccess && posts.length === 0 && (
        <EmptyState title="You have not posted yet" text="Your posts will show up here." />
      )}
      {posts.map((post) => (
        <PostCard key={post._id} post={post} />
      ))}
    </div>
  )
}
