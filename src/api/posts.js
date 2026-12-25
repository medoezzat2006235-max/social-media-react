import { api } from './client'

export const POSTS_LIMIT = 10

function buildPostForm({ body, image }) {
  const formData = new FormData()
  if (body) formData.append('body', body)
  if (image) formData.append('image', image)
  return formData
}

export async function getPosts(page = 1) {
  const { data } = await api.get('/posts', { params: { page, limit: POSTS_LIMIT } })
  return { posts: data.data.posts, pagination: data.meta?.pagination }
}

export async function getUserPosts(userId) {
  const { data } = await api.get(`/users/${userId}/posts`)
  return data.data.posts
}

export async function getPost(postId) {
  const { data } = await api.get(`/posts/${postId}`)
  return data.data.post
}

export async function createPost(values) {
  const { data } = await api.post('/posts', buildPostForm(values))
  return data.data
}

export async function updatePost({ postId, ...values }) {
  const { data } = await api.put(`/posts/${postId}`, buildPostForm(values))
  return data.data
}

export async function deletePost(postId) {
  const { data } = await api.delete(`/posts/${postId}`)
  return data
}
