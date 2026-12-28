import { request } from './client'

export function getWallet() {
  return request('/wallet', { auth: true })
}
