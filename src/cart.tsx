import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react'
import type { MenuItem } from './types'

const STORAGE_KEY = 'shawarma_cart'

type CartMap = Record<string, number>

type CartContextValue = {
  qtyOf: (itemId: number) => number
  setQty: (itemId: number, qty: number) => void
  add: (itemId: number) => void
  clear: () => void
  lines: { item: MenuItem; qty: number }[]
  total: number
  count: number
  syncMenu: (items: MenuItem[]) => void
}

const CartContext = createContext<CartContextValue | null>(null)

function load(): CartMap {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) return {}
    const parsed = JSON.parse(raw) as CartMap
    return parsed && typeof parsed === 'object' ? parsed : {}
  } catch {
    return {}
  }
}

export function CartProvider({ children }: { children: ReactNode }) {
  const [cart, setCart] = useState<CartMap>(() => load())
  const [menu, setMenu] = useState<MenuItem[]>([])

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(cart))
  }, [cart])

  const syncMenu = useCallback((items: MenuItem[]) => {
    setMenu(items)
    setCart((prev) => {
      const next: CartMap = {}
      for (const [k, qty] of Object.entries(prev)) {
        if (items.some((i) => String(i.id) === k && !i.isHidden)) {
          next[k] = qty
        }
      }
      const prevKeys = Object.keys(prev)
      const nextKeys = Object.keys(next)
      if (
        prevKeys.length === nextKeys.length &&
        nextKeys.every((k) => prev[k] === next[k])
      ) {
        return prev
      }
      return next
    })
  }, [])

  const qtyOf = useCallback((itemId: number) => cart[String(itemId)] ?? 0, [cart])

  const setQty = useCallback((itemId: number, qty: number) => {
    setCart((prev) => {
      const next = { ...prev }
      if (qty <= 0) delete next[String(itemId)]
      else next[String(itemId)] = qty
      return next
    })
  }, [])

  const add = useCallback((itemId: number) => {
    setCart((prev) => {
      const key = String(itemId)
      return { ...prev, [key]: (prev[key] ?? 0) + 1 }
    })
  }, [])

  const clear = useCallback(() => setCart({}), [])

  const lines = useMemo(() => {
    const result: { item: MenuItem; qty: number }[] = []
    for (const [k, qty] of Object.entries(cart)) {
      const item = menu.find((i) => String(i.id) === k)
      if (item) result.push({ item, qty })
    }
    return result
  }, [cart, menu])

  const total = useMemo(
    () => lines.reduce((s, l) => s + l.item.price * l.qty, 0),
    [lines],
  )
  const count = useMemo(() => lines.reduce((s, l) => s + l.qty, 0), [lines])

  const value = useMemo(
    () => ({ qtyOf, setQty, add, clear, lines, total, count, syncMenu }),
    [qtyOf, setQty, add, clear, lines, total, count, syncMenu],
  )

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>
}

export function useCart(): CartContextValue {
  const ctx = useContext(CartContext)
  if (!ctx) throw new Error('CartProvider missing')
  return ctx
}
