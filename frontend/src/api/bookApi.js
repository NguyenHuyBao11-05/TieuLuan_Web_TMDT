import { request } from './client'

let categoriesRequest = null

export function getCategories() {
  if (!categoriesRequest) {
    categoriesRequest = request('/categories').catch((error) => {
      categoriesRequest = null
      throw error
    })
  }
  return categoriesRequest
}

export function getBooks(params) {
  const query = new URLSearchParams()
  Object.entries(params).forEach(([key, value]) => {
    if (value !== undefined && value !== null && value !== '') {
      query.set(key, value)
    }
  })
  return request(`/books?${query}`)
}

export function getBook(id) {
  return request(`/books/${id}`)
}

export function getRelatedBooks(id, limit = 6) {
  return request(`/books/${id}/related?limit=${limit}`)
}

export function getBookReviews(id) {
  return request(`/books/${id}/reviews`)
}

export function getMyReview(id) {
  return request(`/books/${id}/my-review`, { auth: true })
}

export function saveReview(id, rating, comment) {
  return request(`/books/${id}/my-review`, { method: 'PUT', body: { rating, comment }, auth: true })
}

export function recordView(id) {
  return request(`/books/${id}/view`, { method: 'POST', auth: true })
}
