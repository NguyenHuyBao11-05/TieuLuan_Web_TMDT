import { request } from './client'

const savedRequests = {}

function getOnce(path) {
  if (!savedRequests[path]) {
    savedRequests[path] = request(path).catch((error) => {
      delete savedRequests[path]
      throw error
    })
  }
  return savedRequests[path]
}

export function getProvinces() {
  return getOnce('/provinces')
}

export function getWards(provinceCode) {
  return getOnce(`/provinces/${provinceCode}/wards`)
}
