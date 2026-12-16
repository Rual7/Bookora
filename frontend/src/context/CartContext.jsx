import { createContext, useCallback, useContext, useEffect, useState } from 'react'
import { api } from '../api/client.js'
import { useAuth } from './AuthContext.jsx'

const CartContext = createContext(null)

const GUEST_KEY = 'bookora-guest-cart'
const EMPTY_CART = { items: [], itemCount: 0, subtotal: 0, shippingCost: 0, total: 0, currency: 'EUR', standardShipping: 0, freeShippingAbove: 0 }

function readGuestItems() {
  try {
    return JSON.parse(localStorage.getItem(GUEST_KEY)) ?? []
  } catch {
    return []
  }
}

function saveGuestItems(items) {
  try {
    localStorage.setItem(GUEST_KEY, JSON.stringify(items))
  } catch {
    // Storage can be blocked; the cart then lasts until the page is closed.
  }
}

// Asks the server for current prices and keeps only what can really be bought.
async function priceGuestItems(items) {
  if (items.length === 0) return EMPTY_CART
  const priced = await api.post('/api/cart/preview', { items })
  saveGuestItems(priced.items.map(({ productId, quantity }) => ({ productId, quantity })))
  return priced
}

async function moveGuestItemsToAccount() {
  // Emptied first, so a second run of this effect (React StrictMode, a second tab) cannot add the items twice.
  const items = readGuestItems()
  saveGuestItems([])
  for (const item of items) {
    try {
      await api.post('/api/cart/items', item)
    } catch {
      // Skip what can no longer be bought (out of stock, removed).
    }
  }
}

/**
 * Signed-in customers have their cart on the server. Visitors keep only product ids and quantities
 * in the browser; the server prices them (/api/cart/preview), and they are moved into the
 * customer's real cart when the visitor signs in.
 */
export function CartProvider({ children }) {
  const { user } = useAuth()
  const [cart, setCart] = useState(EMPTY_CART)
  // False until the first answer, so a page does not claim the cart is empty while it is still loading.
  const [loaded, setLoaded] = useState(false)

  useEffect(() => {
    if (user === undefined) return
    const load = user
      ? moveGuestItemsToAccount().then(() => api.get('/api/cart'))
      : priceGuestItems(readGuestItems())
    load.then(setCart).catch(() => setCart(EMPTY_CART)).finally(() => setLoaded(true))
  }, [user])

  async function addItem(productId, quantity = 1) {
    if (user) {
      setCart(await api.post('/api/cart/items', { productId, quantity }))
    } else {
      setCart(await priceGuestItems([...readGuestItems(), { productId, quantity }]))
    }
  }

  async function changeQuantity(productId, quantity) {
    if (user) {
      setCart(await api.put(`/api/cart/items/${productId}`, { quantity }))
    } else {
      const others = readGuestItems().filter((item) => item.productId !== productId)
      setCart(await priceGuestItems([...others, { productId, quantity }]))
    }
  }

  async function removeItem(productId) {
    if (user) {
      setCart(await api.delete(`/api/cart/items/${productId}`))
    } else {
      setCart(await priceGuestItems(readGuestItems().filter((item) => item.productId !== productId)))
    }
  }

  // Prices and availability can change while the page is open (an administrator edits a book), and the server empties
  // the cart when an order is placed. This loads the cart as it is now.
  const refreshCart = useCallback(async () => {
    if (user === undefined) return
    setCart(user ? await api.get('/api/cart') : await priceGuestItems(readGuestItems()))
  }, [user])

  return (
    <CartContext value={{ cart, itemCount: cart.itemCount, addItem, changeQuantity, removeItem, loaded, refreshCart }}>
      {children}
    </CartContext>
  )
}

export function useCart() {
  return useContext(CartContext)
}
