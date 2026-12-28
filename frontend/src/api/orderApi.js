import { request } from './client'

export function getOrders() {
  return request('/orders', { auth: true })
}

export function getOrder(id) {
  return request(`/orders/${id}`, { auth: true })
}

export function createOrder(addressId, note, shippingFee, walletAmount) {
  return request('/orders', { method: 'POST', body: { addressId, note, shippingFee, walletAmount }, auth: true })
}

export function confirmReceived(id) {
  return request(`/orders/${id}/received`, { method: 'PUT', auth: true })
}

export function cancelOrder(id) {
  return request(`/orders/${id}/cancel`, { method: 'PUT', auth: true })
}
