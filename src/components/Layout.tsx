import { NavLink, Outlet } from 'react-router'
import type { User } from '../types'
import { useCart } from '../cart'

export function Layout({ user }: { user: User }) {
  const { count } = useCart()

  return (
    <div className="app-shell">
      <div className="app-content">
        <Outlet />
      </div>
      <nav className="tabbar">
        <NavLink to="/" end>
          Меню
        </NavLink>
        <NavLink to="/cart">Корзина{count ? ` (${count})` : ''}</NavLink>
        <NavLink to="/orders">Заказы</NavLink>
        {user.isAdmin ? <NavLink to="/admin">Оператор</NavLink> : null}
      </nav>
    </div>
  )
}
