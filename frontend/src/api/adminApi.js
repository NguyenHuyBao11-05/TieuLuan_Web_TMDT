import { request } from './client'

export function getStats() {
  return request('/admin/stats', { auth: true })
}

export function getAdminOrders() {
  return request('/admin/orders', { auth: true })
}

export function updateOrderStatus(id, status, withoutGhn = false) {
  return request(`/admin/orders/${id}/status`, { method: 'PUT', body: { status, withoutGhn }, auth: true })
}

export function updateFromShipping(id) {
  return request(`/admin/orders/${id}/shipping`, { method: 'PUT', auth: true })
}

export function updateBook(id, price, stockQuantity) {
  return request(`/admin/books/${id}`, { method: 'PUT', body: { price, stockQuantity }, auth: true })
}
