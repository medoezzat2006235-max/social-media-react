import axios from 'axios'

export const BASE_URL = import.meta.env.VITE_API_URL || 'https://route-posts.routemisr.com'
export const TOKEN_KEY = 'route-posts-token'

export const api = axios.create({ baseURL: BASE_URL })

api.interceptors.request.use((config) => {
  const token = localStorage.getItem(TOKEN_KEY)
  if (token) config.headers.Authorization = `Bearer ${token}`
  return config
})

// If the token is rejected, tell the app so it can sign the user out
api.interceptors.response.use(
  (response) => response,
  (error) => {
    const url = error.config?.url || ''
    const isAuthCall = url.includes('/users/signin') || url.includes('/users/change-password')
    if (error.response?.status === 401 && !isAuthCall) {
      window.dispatchEvent(new Event('auth:unauthorized'))
    }
    return Promise.reject(error)
  },
)

export function getErrorMessage(error, fallback = 'Something went wrong. Please try again.') {
  if (error?.response?.data?.message) return error.response.data.message.replaceAll('"', '')
  if (error?.code === 'ERR_NETWORK') return 'Network error. Check your internet connection.'
  return error?.message || fallback
}
