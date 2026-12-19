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
  if (body) {
    headers['Content-Type'] = 'application/json'
  }
  if (auth && getToken()) {
    headers.Authorization = `Bearer ${getToken()}`
  }

  let response
  try {
    response = await fetch(`/api${path}`, {
      method,
      headers,
      body: body ? JSON.stringify(body) : undefined,
    })
  } catch {
    throw new Error('Không thể kết nối đến máy chủ')
  }

  const data = await response.json().catch(() => null)
  if (!response.ok) {
    const error = new Error(data?.message || 'Không thể kết nối đến máy chủ')
    error.status = response.status
    error.errors = data?.errors || {}
    throw error
  }
  return data
}
