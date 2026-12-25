import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { useState } from 'react'
import toast from 'react-hot-toast'
import { getErrorMessage } from '../api/client'
import { createComment, deleteComment, getComments, updateComment } from '../api/comments'
import { useAuth } from '../context/AuthContext'
import { timeAgo } from '../utils/format'
import Avatar from './Avatar'
import ConfirmDialog from './ConfirmDialog'
import { ErrorState, PageLoader, Spinner } from './Feedback'

function CommentItem({ comment, postId, postOwnerId, onChanged }) {
  const { user } = useAuth()
  const [isEditing, setIsEditing] = useState(false)
  const [draft, setDraft] = useState(comment.content || '')
  const [isConfirmingDelete, setIsConfirmingDelete] = useState(false)

  const author = comment.commentCreator
  const isOwner = Boolean(user?._id) && author?._id === user._id
  // The API lets the post owner delete any comment on their post
  const canDelete = isOwner || (Boolean(user?._id) && postOwnerId === user._id)

  const updateMutation = useMutation({
    mutationFn: updateComment,
    onSuccess: () => {
      toast.success('Comment updated')
      setIsEditing(false)
      onChanged()
    },
    onError: (error) => toast.error(getErrorMessage(error)),
  })

  const deleteMutation = useMutation({
    mutationFn: deleteComment,
    onSuccess: () => {
      toast.success('Comment deleted')
      setIsConfirmingDelete(false)
      onChanged()
    },
    onError: (error) => toast.error(getErrorMessage(error)),
  })

  function handleSave(event) {
    event.preventDefault()
    const content = draft.trim()
    if (!content) return
    updateMutation.mutate({ postId, commentId: comment._id, content })
  }

  return (
    <li className="flex gap-3">
      <Avatar user={author} size="sm" />
      <div className="min-w-0 flex-1">
        <div className="rounded-2xl bg-slate-100 px-4 py-2.5">
          <p className="text-sm font-semibold text-slate-900">{author?.name || 'Unknown user'}</p>

          {isEditing ? (
            <form onSubmit={handleSave} className="mt-2 space-y-2">
              <textarea
                className="input min-h-16"
                aria-label="Edit comment"
                value={draft}
                onChange={(event) => setDraft(event.target.value)}
                disabled={updateMutation.isPending}
                autoFocus
              />
              <div className="flex justify-end gap-2">
                <button
                  type="button"
                  className="btn-ghost bg-white px-3 py-1.5 text-xs"
                  onClick={() => {
                    setIsEditing(false)
                    setDraft(comment.content || '')
                  }}
                  disabled={updateMutation.isPending}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="btn-primary px-3 py-1.5 text-xs"
                  disabled={updateMutation.isPending || !draft.trim()}
                >
                  {updateMutation.isPending && <Spinner className="h-3 w-3" />}
                  Save
                </button>
              </div>
            </form>
          ) : (
            <>
              <p className="text-sm break-words whitespace-pre-wrap">{comment.content}</p>
              {comment.image && (
                <img src={comment.image} alt="Comment attachment" className="mt-2 max-h-60 rounded-xl" />
              )}
            </>
          )}
        </div>

        <div className="mt-1 flex items-center gap-3 px-2 text-xs text-slate-500">
          <time dateTime={comment.createdAt}>{timeAgo(comment.createdAt)}</time>
          {isOwner && !isEditing && (
            <button
              type="button"
              className="cursor-pointer font-medium hover:text-brand-600"
              onClick={() => setIsEditing(true)}
            >
              Edit
            </button>
          )}
          {canDelete && !isEditing && (
            <button
              type="button"
              className="cursor-pointer font-medium hover:text-red-600"
              onClick={() => setIsConfirmingDelete(true)}
            >
              Delete
            </button>
          )}
        </div>
      </div>

      {isConfirmingDelete && (
        <ConfirmDialog
          title="Delete comment?"
          text="This comment will be removed. This cannot be undone."
          isLoading={deleteMutation.isPending}
          onConfirm={() => deleteMutation.mutate({ postId, commentId: comment._id })}
          onCancel={() => setIsConfirmingDelete(false)}
        />
      )}
    </li>
  )
}

export default function Comments({ postId, postOwnerId }) {
  const { user } = useAuth()
  const queryClient = useQueryClient()
  const [content, setContent] = useState('')

  const commentsQuery = useQuery({
    queryKey: ['comments', postId],
    queryFn: () => getComments(postId),
  })

  function refresh() {
    queryClient.invalidateQueries({ queryKey: ['comments', postId] })
    // Comment counts are shown on the post cards, so refresh those too
    queryClient.invalidateQueries({ queryKey: ['posts'] })
    queryClient.invalidateQueries({ queryKey: ['user-posts'] })
  }

  const createMutation = useMutation({
    mutationFn: createComment,
    onSuccess: () => {
      toast.success('Comment added')
      setContent('')
      refresh()
    },
    onError: (error) => toast.error(getErrorMessage(error)),
  })

  function handleSubmit(event) {
    event.preventDefault()
    const trimmed = content.trim()
    if (!trimmed) return
    createMutation.mutate({ postId, content: trimmed })
  }

  const comments = commentsQuery.data || []

  return (
    <section className="card p-5" aria-label="Comments">
      <h2 className="font-bold text-slate-900">
        Comments {commentsQuery.isSuccess && <span className="text-slate-400">({comments.length})</span>}
      </h2>

      <form onSubmit={handleSubmit} className="mt-4 flex items-start gap-3">
        <Avatar user={user} size="sm" />
        <input
          className="input"
          placeholder="Write a comment..."
          aria-label="Write a comment"
          value={content}
          onChange={(event) => setContent(event.target.value)}
          disabled={createMutation.isPending}
        />
        <button
          type="submit"
          className="btn-primary shrink-0"
          disabled={createMutation.isPending || !content.trim()}
        >
          {createMutation.isPending ? <Spinner className="h-4 w-4" /> : 'Send'}
        </button>
      </form>

      <div className="mt-5">
        {commentsQuery.isPending && <PageLoader text="Loading comments..." />}
        {commentsQuery.isError && (
          <ErrorState error={commentsQuery.error} onRetry={commentsQuery.refetch} />
        )}
        {commentsQuery.isSuccess && comments.length === 0 && (
          <p className="py-6 text-center text-sm text-slate-500">No comments yet. Be the first to comment.</p>
        )}
        {comments.length > 0 && (
          <ul className="space-y-4">
            {comments.map((comment) => (
              <CommentItem
                key={comment._id}
                comment={comment}
                postId={postId}
                postOwnerId={postOwnerId}
                onChanged={refresh}
              />
            ))}
          </ul>
        )}
      </div>
    </section>
  )
}
