export function formatPrice(price) {
  return price.toLocaleString('vi-VN') + 'đ'
}

export function formatDate(value) {
  return new Date(value).toLocaleDateString('vi-VN')
}

export const SHIPPING_FEE = 30000
export const FREE_SHIPPING_FROM = 300000

export function getShippingFee(subtotal) {
  return subtotal >= FREE_SHIPPING_FROM || subtotal === 0 ? 0 : SHIPPING_FEE
}
