export async function request(path) {
  let response
  try {
    response = await fetch(`/api${path}`)
  } catch {
    throw new Error('Không thể kết nối đến máy chủ')
  }

  const data = await response.json().catch(() => null)
  if (!response.ok) {
    const error = new Error(data?.message || 'Không thể kết nối đến máy chủ')
    error.status = response.status
    throw error
  }
  return data
}
