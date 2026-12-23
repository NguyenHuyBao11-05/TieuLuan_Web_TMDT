import { request } from './client'

export function getAddresses() {
  return request('/addresses', { auth: true })
}

export function createAddress(data) {
  return request('/addresses', { method: 'POST', body: data, auth: true })
}

export function updateAddress(id, data) {
  return request(`/addresses/${id}`, { method: 'PUT', body: data, auth: true })
}

export function deleteAddress(id) {
  return request(`/addresses/${id}`, { method: 'DELETE', auth: true })
}
