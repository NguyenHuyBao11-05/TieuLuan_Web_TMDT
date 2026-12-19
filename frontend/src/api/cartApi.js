import { request } from './client'

export function getCart() {
  return request('/cart', { auth: true })
}

export function addCartItem(bookId, quantity) {
  return request('/cart/items', { method: 'POST', body: { bookId, quantity }, auth: true })
}

export function updateCartItem(bookId, quantity) {
  return request(`/cart/items/${bookId}`, { method: 'PUT', body: { quantity }, auth: true })
}

export function removeCartItem(bookId) {
  return request(`/cart/items/${bookId}`, { method: 'DELETE', auth: true })
}

export function clearServerCart() {
  return request('/cart', { method: 'DELETE', auth: true })
}

export function mergeCart(items) {
  return request('/cart/merge', { method: 'POST', body: { items }, auth: true })
}
