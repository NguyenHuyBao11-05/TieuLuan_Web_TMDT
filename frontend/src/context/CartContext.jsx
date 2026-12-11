import { createContext, useContext, useEffect, useState } from 'react'

const CartContext = createContext(null)

function loadCart() {
  try {
    const saved = JSON.parse(localStorage.getItem('cart')) || []
    return saved.filter((item) => item.book)
  } catch {
    return []
  }
}

function toCartBook(book) {
  return {
    id: book.id,
    title: book.title,
    author: book.author,
    price: book.price,
    originalPrice: book.originalPrice,
    stockQuantity: book.stockQuantity,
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

  const addToCart = (book, quantity = 1) => {
    if (book.stockQuantity <= 0) {
      return
    }
    setItems((current) => {
      const found = current.find((item) => item.bookId === book.id)
      if (found) {
        return current.map((item) =>
          item.bookId === book.id
            ? { ...item, book: toCartBook(book), quantity: Math.min(item.quantity + quantity, book.stockQuantity) }
            : item,
        )
      }
      return [...current, { bookId: book.id, book: toCartBook(book), quantity: Math.min(quantity, book.stockQuantity) }]
    })
  }

  const updateQuantity = (bookId, quantity) => {
    setItems((current) =>
      current.map((item) => {
        if (item.bookId !== bookId) return item
        return { ...item, quantity: Math.max(1, Math.min(quantity, item.book.stockQuantity)) }
      }),
    )
  }

  const removeFromCart = (bookId) => {
    setItems((current) => current.filter((item) => item.bookId !== bookId))
  }

  const clearCart = () => setItems([])

  const cartCount = items.reduce((sum, item) => sum + item.quantity, 0)
  const subtotal = items.reduce((sum, item) => sum + item.quantity * item.book.price, 0)

  return (
    <CartContext.Provider value={{ cartItems: items, cartCount, subtotal, addToCart, updateQuantity, removeFromCart, clearCart }}>
      {children}
    </CartContext.Provider>
  )
}

export function useCart() {
  return useContext(CartContext)
}
