import { request } from './client'

export function login(email, password) {
  return request('/auth/login', { method: 'POST', body: { email, password } })
}

export function register(data) {
  return request('/auth/register', { method: 'POST', body: data })
}

export function getMe() {
  return request('/auth/me', { auth: true })
}
