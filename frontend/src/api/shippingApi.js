import { request } from './client'

export function getShippingFee(ward, city) {
  const params = new URLSearchParams({ ward, city })
  return request(`/shipping/fee?${params}`, { auth: true })
}
