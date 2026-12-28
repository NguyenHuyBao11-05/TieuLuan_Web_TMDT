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

export function finishDelivery(id, success) {
  return request(`/admin/orders/${id}/delivery?success=${success}`, { method: 'PUT', auth: true })
}

export function reshipLostOrder(id) {
  return request(`/admin/orders/${id}/reship`, { method: 'PUT', auth: true })
}

export function cancelLostOrder(id) {
  return request(`/admin/orders/${id}/cancel-lost`, { method: 'PUT', auth: true })
}

export function getAdminReturns() {
  return request('/admin/returns', { auth: true })
}

export function approveReturn(id, withoutGhn = false) {
  return request(`/admin/returns/${id}/approve?withoutGhn=${withoutGhn}`, { method: 'PUT', auth: true })
}

export function rejectReturn(id, reason) {
  return request(`/admin/returns/${id}/reject`, { method: 'PUT', body: { reason }, auth: true })
}

export function updateReturnFromShipping(id) {
  return request(`/admin/returns/${id}/shipping`, { method: 'PUT', auth: true })
}

export function refundReturn(id, restoreStock) {
  return request(`/admin/returns/${id}/refund?restoreStock=${restoreStock}`, { method: 'PUT', auth: true })
}

export function updateBook(id, price, stockQuantity) {
  return request(`/admin/books/${id}`, { method: 'PUT', body: { price, stockQuantity }, auth: true })
}
