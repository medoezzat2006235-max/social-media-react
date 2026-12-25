import { api } from './client'

export async function signUp(values) {
  const { data } = await api.post('/users/signup', values)
  return data.data
}

export async function signIn(values) {
  const { data } = await api.post('/users/signin', values)
  return data.data
}

export async function changePassword({ password, newPassword }) {
  const { data } = await api.patch('/users/change-password', { password, newPassword })
  return data.data
}

export async function getMyProfile() {
  const { data } = await api.get('/users/profile-data')
  return data.data.user
}

export async function uploadProfilePhoto(file) {
  const formData = new FormData()
  formData.append('photo', file)
  const { data } = await api.put('/users/upload-photo', formData)
  return data.data
}
