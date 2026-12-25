import { useQuery } from '@tanstack/react-query'
import { Link, useParams } from 'react-router-dom'
import { getPost } from '../api/posts'
import Comments from '../components/Comments'
import { EmptyState, ErrorState, PostSkeleton } from '../components/Feedback'
import PostCard from '../components/PostCard'

export default function PostDetails() {
  const { postId } = useParams()

  const postQuery = useQuery({
    queryKey: ['post', postId],
    queryFn: () => getPost(postId),
  })

  const isNotFound = [400, 404].includes(postQuery.error?.response?.status)

  return (
    <div className="space-y-5">
      <Link to="/" className="inline-block text-sm font-medium text-brand-600 hover:underline">
        ← Back to home
      </Link>

      {postQuery.isPending && <PostSkeleton />}

      {postQuery.isError &&
        (isNotFound ? (
          <EmptyState title="Post not found" text="It may have been deleted." />
        ) : (
          <ErrorState error={postQuery.error} onRetry={postQuery.refetch} />
        ))}

      {postQuery.isSuccess && postQuery.data && (
        <>
          <PostCard post={postQuery.data} isDetails />
          <Comments postId={postId} postOwnerId={postQuery.data.user?._id} />
        </>
      )}
    </div>
  )
}
