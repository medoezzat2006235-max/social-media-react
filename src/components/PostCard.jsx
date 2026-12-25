import { useMutation, useQueryClient } from '@tanstack/react-query'
import { useState } from 'react'
import toast from 'react-hot-toast'
import { Link, useNavigate } from 'react-router-dom'
import { getErrorMessage } from '../api/client'
import { deletePost, updatePost } from '../api/posts'
import { useAuth } from '../context/AuthContext'
import { timeAgo } from '../utils/format'
import Avatar from './Avatar'
import ConfirmDialog from './ConfirmDialog'
import PostForm from './PostForm'

export default function PostCard({ post, isDetails = false }) {
  const { user } = useAuth()
  const queryClient = useQueryClient()
  const navigate = useNavigate()
  const [isEditing, setIsEditing] = useState(false)
  const [isConfirmingDelete, setIsConfirmingDelete] = useState(false)

  const author = post.user
  const isOwner = Boolean(user?._id) && author?._id === user._id

  function refreshPosts() {
    queryClient.invalidateQueries({ queryKey: ['posts'] })
    queryClient.invalidateQueries({ queryKey: ['user-posts'] })
    queryClient.invalidateQueries({ queryKey: ['post', post._id] })
  }

  const updateMutation = useMutation({
    mutationFn: updatePost,
    onSuccess: () => {
      toast.success('Post updated')
      setIsEditing(false)
      refreshPosts()
    },
    onError: (error) => toast.error(getErrorMessage(error)),
  })

  const deleteMutation = useMutation({
    mutationFn: deletePost,
    onSuccess: () => {
      toast.success('Post deleted')
      setIsConfirmingDelete(false)
      if (isDetails) {
        queryClient.removeQueries({ queryKey: ['post', post._id] })
        queryClient.invalidateQueries({ queryKey: ['posts'] })
        queryClient.invalidateQueries({ queryKey: ['user-posts'] })
        navigate('/', { replace: true })
      } else {
        refreshPosts()
      }
    },
    onError: (error) => toast.error(getErrorMessage(error)),
  })

  return (
    <article className="card p-5">
      <header className="flex items-start justify-between gap-3">
        <div className="flex items-center gap-3">
          <Avatar user={author} />
          <div>
            <p className="font-semibold text-slate-900">{author?.name || 'Unknown user'}</p>
            <p className="text-xs text-slate-500">
              {author?.username && <span>@{author.username} · </span>}
              <time dateTime={post.createdAt}>{timeAgo(post.createdAt)}</time>
            </p>
          </div>
        </div>

        {isOwner && !isEditing && (
          <div className="flex gap-1">
            <button
              type="button"
              className="btn-ghost px-3 py-1.5 text-xs"
              onClick={() => setIsEditing(true)}
            >
              Edit
            </button>
            <button
              type="button"
              className="btn px-3 py-1.5 text-xs text-red-600 hover:bg-red-50"
              onClick={() => setIsConfirmingDelete(true)}
            >
              Delete
            </button>
          </div>
        )}
      </header>

      {isEditing ? (
        <div className="mt-4">
          <PostForm
            initialBody={post.body || ''}
            initialImage={post.image || null}
            submitLabel="Save"
            pendingLabel="Saving..."
            isPending={updateMutation.isPending}
            onSubmit={(values) => updateMutation.mutate({ postId: post._id, ...values })}
            onCancel={() => setIsEditing(false)}
            autoFocus
          />
        </div>
      ) : (
        <>
          {post.body && (
            <p className="mt-4 text-[15px] leading-relaxed break-words whitespace-pre-wrap">{post.body}</p>
          )}
          {post.image && (
            <img
              src={post.image}
              alt={post.body ? post.body.slice(0, 80) : 'Post image'}
              className="mt-4 max-h-[32rem] w-full rounded-xl object-cover"
              loading="lazy"
            />
          )}
          {/* A shared post shows the original post inside it */}
          {post.sharedPost && (
            <Link
              to={`/posts/${post.sharedPost._id}`}
              className="mt-4 block rounded-xl border border-slate-200 p-4 transition hover:bg-slate-50"
            >
              <div className="flex items-center gap-2">
                <Avatar user={post.sharedPost.user} size="sm" />
                <p className="text-sm font-semibold text-slate-900">
                  {post.sharedPost.user?.name || 'Unknown user'}
                </p>
              </div>
              {post.sharedPost.body && (
                <p className="mt-2 text-sm break-words whitespace-pre-wrap">{post.sharedPost.body}</p>
              )}
              {post.sharedPost.image && (
                <img
                  src={post.sharedPost.image}
                  alt="Shared post"
                  className="mt-3 max-h-80 w-full rounded-lg object-cover"
                  loading="lazy"
                />
              )}
            </Link>
          )}
        </>
      )}

      {!isDetails && (
        <footer className="mt-4 border-t border-slate-100 pt-3">
          <Link
            to={`/posts/${post._id}`}
            className="text-sm font-medium text-brand-600 hover:underline"
          >
            💬 {post.commentsCount ?? 0} {post.commentsCount === 1 ? 'comment' : 'comments'} · View post
          </Link>
        </footer>
      )}

      {isConfirmingDelete && (
        <ConfirmDialog
          title="Delete post?"
          text="This post and its comments will be removed. This cannot be undone."
          isLoading={deleteMutation.isPending}
          onConfirm={() => deleteMutation.mutate(post._id)}
          onCancel={() => setIsConfirmingDelete(false)}
        />
      )}
    </article>
  )
}
