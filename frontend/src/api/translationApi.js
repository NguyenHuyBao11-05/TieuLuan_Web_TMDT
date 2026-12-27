import { request } from './client'

export function translateTexts(texts) {
  return request('/translations', { method: 'POST', body: { texts } })
}
