export const orderStatuses = {
  PENDING: 'Chờ xác nhận',
  CONFIRMED: 'Đã xác nhận',
  SHIPPING: 'Đang giao',
  DELIVERED: 'Đã giao',
  CANCELLED: 'Đã hủy',
}

const sampleOrders = [
  {
    id: 1002,
    createdAt: '2026-11-10T09:30:00',
    status: 'SHIPPING',
    address: { recipientName: 'Nguyễn Văn A', phone: '0901234567', addressLine: '12 Đường số 6, Linh Trung', city: 'TP. Thủ Đức' },
    items: [
      { bookId: 3, title: 'Cây Cam Ngọt Của Tôi', author: 'José Mauro de Vasconcelos', quantity: 1, price: 92000 },
      { bookId: 12, title: 'Tôi Thấy Hoa Vàng Trên Cỏ Xanh', author: 'Nguyễn Nhật Ánh', quantity: 1, price: 102000 },
      { bookId: 7, title: 'Hoàng Tử Bé', author: 'Antoine de Saint-Exupéry', quantity: 2, price: 59000 },
    ],
    shippingFee: 0,
  },
  {
    id: 1001,
    createdAt: '2026-10-25T14:10:00',
    status: 'DELIVERED',
    address: { recipientName: 'Nguyễn Văn A', phone: '0901234567', addressLine: '12 Đường số 6, Linh Trung', city: 'TP. Thủ Đức' },
    items: [{ bookId: 2, title: 'Đắc Nhân Tâm', author: 'Dale Carnegie', quantity: 1, price: 86000 }],
    shippingFee: 30000,
  },
]

export function getOrders() {
  try {
    const saved = JSON.parse(localStorage.getItem('orders'))
    if (!saved || saved.some((order) => order.items.some((item) => !item.title))) {
      return sampleOrders
    }
    return saved
  } catch {
    return sampleOrders
  }
}

function saveOrders(orders) {
  try {
    localStorage.setItem('orders', JSON.stringify(orders))
  } catch {
    return
  }
}

export function getOrderById(id) {
  return getOrders().find((order) => order.id === Number(id))
}

export function createOrder(address, cartItems, shippingFee) {
  const orders = getOrders()
  const order = {
    id: Math.max(1000, ...orders.map((o) => o.id)) + 1,
    createdAt: new Date().toISOString(),
    status: 'PENDING',
    address,
    items: cartItems.map((item) => ({
      bookId: item.bookId,
      title: item.book.title,
      author: item.book.author,
      quantity: item.quantity,
      price: item.book.price,
    })),
    shippingFee,
  }
  saveOrders([order, ...orders])
  return order
}

export function cancelOrder(id) {
  const orders = getOrders().map((order) =>
    order.id === id && order.status === 'PENDING' ? { ...order, status: 'CANCELLED' } : order,
  )
  saveOrders(orders)
}

export function getOrderTotal(order) {
  return order.items.reduce((sum, item) => sum + item.price * item.quantity, 0) + order.shippingFee
}
