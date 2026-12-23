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
  if (body) {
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
      body: body ? JSON.stringify(body) : undefined,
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
