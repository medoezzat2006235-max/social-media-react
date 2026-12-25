import { api } from './client'

function buildCommentForm(content) {
  const formData = new FormData()
  formData.append('content', content)
  return formData
}

export async function getComments(postId) {
  // The endpoint is paginated, so keep asking until every page is loaded
  const comments = []
  let page = 1
  let numberOfPages = 1
  do {
    const { data } = await api.get(`/posts/${postId}/comments`, { params: { page, limit: 50 } })
    comments.push(...data.data.comments)
    numberOfPages = data.meta?.pagination?.numberOfPages || 1
    page += 1
  } while (page <= numberOfPages)
  return comments
}

export async function createComment({ postId, content }) {
  const { data } = await api.post(`/posts/${postId}/comments`, buildCommentForm(content))
  return data.data
}

export async function updateComment({ postId, commentId, content }) {
  const { data } = await api.put(`/posts/${postId}/comments/${commentId}`, buildCommentForm(content))
  return data.data
}

export async function deleteComment({ postId, commentId }) {
  const { data } = await api.delete(`/posts/${postId}/comments/${commentId}`)
  return data
}
