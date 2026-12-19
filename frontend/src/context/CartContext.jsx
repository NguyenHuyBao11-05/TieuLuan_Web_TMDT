import { createContext, useContext, useEffect, useRef, useState } from 'react'
import { addCartItem, clearServerCart, getCart, mergeCart, removeCartItem, updateCartItem } from '../api/cartApi'
import { useAuth } from './AuthContext'

const CartContext = createContext(null)

function loadGuestCart() {
  try {
    const saved = JSON.parse(localStorage.getItem('cart')) || []
    return saved.filter((item) => item.book)
  } catch {
    return []
  }
}

function saveGuestCart(items) {
  try {
    localStorage.setItem('cart', JSON.stringify(items))
  } catch {
    return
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

function addGuestItem(items, book, quantity) {
  const found = items.find((item) => item.bookId === book.id)
  const total = (found ? found.quantity : 0) + quantity
  if (book.stockQuantity <= 0) {
    throw new Error('errorOutOfStock')
  }
  if (total > book.stockQuantity) {
    throw new Error('errorStock')
  }
  const newItem = { bookId: book.id, book: toCartBook(book), quantity: total }
  return found ? items.map((item) => (item.bookId === book.id ? newItem : item)) : [...items, newItem]
}

async function loadUserCart() {
  const guestItems = loadGuestCart()
  if (guestItems.length === 0) {
    return getCart()
  }
  const items = await mergeCart(guestItems.map(({ bookId, quantity }) => ({ bookId, quantity })))
  saveGuestCart([])
  return items
}

export function CartProvider({ children }) {
  const { user, logout } = useAuth()
  const userId = user?.id ?? null
  const currentUserId = useRef(userId)
  const queue = useRef(Promise.resolve())
  const [cart, setCart] = useState(() => ({ userId: null, items: loadGuestCart(), error: '' }))

  const cartLoading = cart.userId !== userId
  const items = cartLoading ? [] : cart.items

  const runInOrder = (action) => {
    const result = queue.current.then(action)
    queue.current = result.catch(() => null)
    return result
  }

  const showCart = (newItems, error = '') => {
    if (currentUserId.current === userId) {
      setCart({ userId, items: newItems, error })
    }
  }

  const handleError = (error) => {
    if (error.status === 401 && currentUserId.current === userId) {
      logout()
    }
  }

  const reloadCart = () =>
    runInOrder(loadUserCart)
      .then((data) => showCart(data))
      .catch((error) => {
        showCart([], error.message)
        handleError(error)
      })

  useEffect(() => {
    currentUserId.current = userId
    if (userId === null) {
      showCart(loadGuestCart())
    } else {
      reloadCart()
    }
  }, [userId])

  const changeCart = (newItems, sendRequest) => {
    showCart(newItems)
    if (userId === null) {
      saveGuestCart(newItems)
      return
    }
    runInOrder(sendRequest).catch((error) => {
      handleError(error)
      reloadCart()
    })
  }

  const addToCart = async (book, quantity = 1) => {
    if (userId === null) {
      const newItems = addGuestItem(items, book, quantity)
      showCart(newItems)
      saveGuestCart(newItems)
      return
    }
    try {
      showCart(await runInOrder(() => addCartItem(book.id, quantity)))
    } catch (error) {
      handleError(error)
      throw error
    }
  }

  const updateQuantity = (bookId, quantity) => {
    const item = items.find((i) => i.bookId === bookId)
    const newQuantity = Math.max(1, Math.min(quantity, item.book.stockQuantity))
    if (newQuantity === item.quantity) {
      return
    }
    changeCart(
      items.map((i) => (i.bookId === bookId ? { ...i, quantity: newQuantity } : i)),
      () => updateCartItem(bookId, newQuantity),
    )
  }

  const removeFromCart = (bookId) => {
    changeCart(
      items.filter((item) => item.bookId !== bookId),
      () => removeCartItem(bookId),
    )
  }

  const clearCart = () => changeCart([], clearServerCart)

  const cartCount = items.reduce((sum, item) => sum + item.quantity, 0)
  const subtotal = items.reduce((sum, item) => sum + item.quantity * item.book.price, 0)
  const enoughStock = items.every((item) => item.quantity <= item.book.stockQuantity)

  return (
    <CartContext.Provider
      value={{
        cartItems: items,
        cartCount,
        subtotal,
        enoughStock,
        cartLoading,
        cartError: cart.error,
        addToCart,
        updateQuantity,
        removeFromCart,
        clearCart,
      }}
    >
      {children}
    </CartContext.Provider>
  )
}

export function useCart() {
  return useContext(CartContext)
}
