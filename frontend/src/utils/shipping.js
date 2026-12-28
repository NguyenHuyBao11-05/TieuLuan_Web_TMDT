const labels = {
  ready_to_pick: 'ghnReady',
  picking: 'ghnPicking',
  money_collect_picking: 'ghnPicking',
  picked: 'ghnTransporting',
  storing: 'ghnTransporting',
  sorting: 'ghnTransporting',
  transporting: 'ghnTransporting',
  delivering: 'ghnDelivering',
  money_collect_delivering: 'ghnDelivering',
  delivered: 'ghnDelivered',
  delivery_fail: 'ghnFailed',
  waiting_to_return: 'ghnReturning',
  return: 'ghnReturning',
  return_transporting: 'ghnReturning',
  return_sorting: 'ghnReturning',
  returning: 'ghnReturning',
  return_fail: 'ghnReturning',
  returned: 'ghnReturned',
  cancel: 'ghnCancelled',
  lost: 'ghnLost',
  damage: 'ghnDamaged',
}

export function isArrived(order) {
  return order.shippingStatus === 'delivered'
}

export function isLost(order) {
  return order.status === 'SHIPPING' && ['lost', 'damage'].includes(order.shippingStatus)
}

export function getShippingLabel(status) {
  return labels[status] || 'ghnProblem'
}
