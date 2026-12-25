import { useMutation, useQueryClient } from '@tanstack/react-query'
import toast from 'react-hot-toast'
import { getErrorMessage } from '../api/client'
import { createPost } from '../api/posts'
import { useAuth } from '../context/AuthContext'
import Avatar from './Avatar'
import PostForm from './PostForm'

export default function CreatePost() {
  const { user } = useAuth()
  const queryClient = useQueryClient()

  const mutation = useMutation({
    mutationFn: createPost,
    onSuccess: () => {
      toast.success('Post created')
      queryClient.invalidateQueries({ queryKey: ['posts'] })
      queryClient.invalidateQueries({ queryKey: ['user-posts'] })
    },
    onError: (error) => toast.error(getErrorMessage(error)),
  })

  return (
    <section className="card p-5" aria-label="Create post">
      <div className="mb-3 flex items-center gap-3">
        <Avatar user={user} />
        <p className="font-semibold text-slate-900">Create a post</p>
      </div>
      <PostForm
        isPending={mutation.isPending}
        onSubmit={(values, clearForm) => mutation.mutate(values, { onSuccess: clearForm })}
      />
    </section>
  )
}
