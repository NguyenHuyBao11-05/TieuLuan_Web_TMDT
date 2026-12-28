import { request, requestImage } from './client'

export function getReturns(orderId) {
  return request(`/orders/${orderId}/returns`, { auth: true })
}

export function createReturn(orderId, data, images) {
  const form = new FormData()
  form.append('data', new Blob([JSON.stringify(data)], { type: 'application/json' }))
  images.forEach((image) => form.append('images', image))
  return request(`/orders/${orderId}/returns`, { method: 'POST', body: form, auth: true })
}

export function cancelReturn(id) {
  return request(`/returns/${id}/cancel`, { method: 'PUT', auth: true })
}

export function saveReturnShippingCode(id, shippingCode) {
  return request(`/returns/${id}/shipping-code`, { method: 'PUT', body: { shippingCode }, auth: true })
}

export function getReturnImage(fileName) {
  return requestImage(`/returns/images/${fileName}`)
}
