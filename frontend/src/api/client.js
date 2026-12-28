export const TOKEN_KEY = 'token'

export function getToken() {
  try {
    return localStorage.getItem(TOKEN_KEY)
  } catch {
    return null
  }
}

export async function request(path, { method = 'GET', body, auth = false } = {}) {
  const headers = {}
  const token = auth ? getToken() : null
  const isForm = body instanceof FormData
  if (body && !isForm) {
    headers['Content-Type'] = 'application/json'
  }
  if (token) {
    headers.Authorization = `Bearer ${token}`
  }

  let response
  try {
    response = await fetch(`/api${path}`, {
      method,
      headers,
      body: body && !isForm ? JSON.stringify(body) : body,
    })
  } catch {
    throw new Error('errorNetwork')
  }

  const data = await response.json().catch(() => null)
  if (!response.ok) {
    if (response.status === 401 && token && token === getToken()) {
      window.dispatchEvent(new Event('token-expired'))
    }
    const error = new Error(data?.message || 'errorNetwork')
    error.status = response.status
    error.errors = data?.errors || {}
    throw error
  }
  return data
}

export async function requestImage(path) {
  const response = await fetch(`/api${path}`, { headers: { Authorization: `Bearer ${getToken()}` } })
  if (!response.ok) {
    throw new Error('errorNetwork')
  }
  return response.blob()
}
