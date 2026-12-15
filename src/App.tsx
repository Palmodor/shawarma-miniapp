import { useEffect, useState } from 'react'
import { BrowserRouter, Navigate, Route, Routes } from 'react-router'
import { getMe } from './api'
import { CartProvider } from './cart'
import { Layout } from './components/Layout'
import { ErrorBlock, Loading } from './components/StateBlock'
import { AdminMenuPage } from './pages/admin/AdminMenuPage'
import { AdminOrdersPage } from './pages/admin/AdminOrdersPage'
import { CartPage } from './pages/CartPage'
import { ItemPage } from './pages/ItemPage'
import { MenuPage } from './pages/MenuPage'
import { OrderPage } from './pages/OrderPage'
import { OrdersPage } from './pages/OrdersPage'
import type { User } from './types'

export default function App() {
  const [user, setUser] = useState<User | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [loading, setLoading] = useState(true)

  const load = () => {
    setLoading(true)
    setError(null)
    getMe()
      .then((res) => setUser(res.user))
      .catch((err: Error) => setError(err.message))
      .finally(() => setLoading(false))
  }

  useEffect(() => {
    load()
  }, [])

  if (loading) return <Loading />
  if (error || !user) {
    return <ErrorBlock message={error ?? 'Нет пользователя'} onRetry={load} />
  }

  return (
    <CartProvider>
      <BrowserRouter>
        <Routes>
          <Route element={<Layout user={user} />}>
            <Route index element={<MenuPage />} />
            <Route path="item/:id" element={<ItemPage />} />
            <Route path="cart" element={<CartPage />} />
            <Route path="orders" element={<OrdersPage />} />
            <Route path="orders/:id" element={<OrderPage />} />
            {user.isAdmin ? (
              <>
                <Route path="admin" element={<AdminOrdersPage />} />
                <Route path="admin/menu" element={<AdminMenuPage />} />
              </>
            ) : (
              <Route path="admin/*" element={<Navigate to="/" replace />} />
            )}
          </Route>
        </Routes>
      </BrowserRouter>
    </CartProvider>
  )
}
