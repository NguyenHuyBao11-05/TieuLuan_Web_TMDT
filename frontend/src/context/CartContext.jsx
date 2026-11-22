import { createContext, useContext, useEffect, useState } from 'react'
import { getBookById } from '../data/books'

const CartContext = createContext(null)

function loadCart() {
  try {
    return JSON.parse(localStorage.getItem('cart')) || []
  } catch {
    return []
  }
}

export function CartProvider({ children }) {
  const [items, setItems] = useState(loadCart)

  useEffect(() => {
    try {
      localStorage.setItem('cart', JSON.stringify(items))
    } catch {
      return
    }
  }, [items])

  const addToCart = (bookId, quantity = 1) => {
    const stock = getBookById(bookId).stock
    setItems((current) => {
      const found = current.find((item) => item.bookId === bookId)
      if (found) {
        return current.map((item) =>
          item.bookId === bookId ? { ...item, quantity: Math.min(item.quantity + quantity, stock) } : item,
        )
      }
      return [...current, { bookId, quantity: Math.min(quantity, stock) }]
    })
  }

  const updateQuantity = (bookId, quantity) => {
    const stock = getBookById(bookId).stock
    const value = Math.max(1, Math.min(quantity, stock))
    setItems((current) => current.map((item) => (item.bookId === bookId ? { ...item, quantity: value } : item)))
  }

  const removeFromCart = (bookId) => {
    setItems((current) => current.filter((item) => item.bookId !== bookId))
  }

  const clearCart = () => setItems([])

  const cartItems = items.map((item) => ({ ...item, book: getBookById(item.bookId) })).filter((item) => item.book)
  const cartCount = cartItems.reduce((sum, item) => sum + item.quantity, 0)
  const subtotal = cartItems.reduce((sum, item) => sum + item.quantity * item.book.price, 0)

  return (
    <CartContext.Provider value={{ cartItems, cartCount, subtotal, addToCart, updateQuantity, removeFromCart, clearCart }}>
      {children}
    </CartContext.Provider>
  )
}

export function useCart() {
  return useContext(CartContext)
}
