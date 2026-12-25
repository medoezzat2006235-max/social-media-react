import { useInfiniteQuery } from '@tanstack/react-query'
import { getPosts } from '../api/posts'
import CreatePost from '../components/CreatePost'
import { EmptyState, ErrorState, PostSkeleton, Spinner } from '../components/Feedback'
import PostCard from '../components/PostCard'

export default function Home() {
  const postsQuery = useInfiniteQuery({
    queryKey: ['posts'],
    queryFn: ({ pageParam }) => getPosts(pageParam),
    initialPageParam: 1,
    getNextPageParam: (lastPage) => lastPage.pagination?.nextPage || undefined,
  })

  const posts = postsQuery.data?.pages.flatMap((page) => page.posts) || []

  return (
    <div className="space-y-5">
      <CreatePost />

      {postsQuery.isPending && (
        <>
          <PostSkeleton />
          <PostSkeleton />
        </>
      )}

      {postsQuery.isError && <ErrorState error={postsQuery.error} onRetry={postsQuery.refetch} />}

      {postsQuery.isSuccess && posts.length === 0 && (
        <EmptyState title="No posts yet" text="Be the first one to share something." />
      )}

      {posts.map((post) => (
        <PostCard key={post._id} post={post} />
      ))}

      {postsQuery.hasNextPage && (
        <div className="flex justify-center pb-6">
          <button
            type="button"
            className="btn-ghost bg-white shadow-sm"
            onClick={() => postsQuery.fetchNextPage()}
            disabled={postsQuery.isFetchingNextPage}
          >
            {postsQuery.isFetchingNextPage && <Spinner className="h-4 w-4" />}
            {postsQuery.isFetchingNextPage ? 'Loading...' : 'Load more posts'}
          </button>
        </div>
      )}
    </div>
  )
}
