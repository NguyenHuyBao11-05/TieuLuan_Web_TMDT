export const RETURN_REASONS = ['DAMAGED', 'WRONG_BOOK', 'MISSING_PAGES', 'TORN_SEAL']

export const returnStatusClass = {
  PENDING: 'status-pending',
  APPROVED: 'status-confirmed',
  REFUNDED: 'status-delivered',
  REJECTED: 'status-cancelled',
  CANCELLED: 'status-cancelled',
}

export function countReturnable(order, returns) {
  const result = {}
  order.items.forEach((item) => {
    const returned = returns
      .filter((request) => request.status !== 'REJECTED' && request.status !== 'CANCELLED')
      .flatMap((request) => request.items)
      .filter((returnItem) => returnItem.bookId === item.bookId)
      .reduce((sum, returnItem) => sum + returnItem.quantity, 0)
    result[item.bookId] = item.quantity - returned
  })
  return result
}
