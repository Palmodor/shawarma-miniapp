import { useEffect, useState } from 'react'
import { Link } from 'react-router'
import { getOrders, patchOrder } from '../../api'
import { ErrorBlock, Loading } from '../../components/StateBlock'
import { StatusBadge } from '../../components/StatusBadge'
import { usePoll } from '../../hooks/usePoll'
import { showAlert } from '../../telegram'
import type { Order } from '../../types'

const FILTERS = [
  { key: 'active', label: 'Активные' },
  { key: 'new', label: 'Новые' },
  { key: 'accepted', label: 'Приняты' },
  { key: 'cooking', label: 'Готовятся' },
  { key: 'delivering', label: 'В пути' },
  { key: 'done', label: 'Готово' },
  { key: 'cancelled', label: 'Отмена' },
  { key: 'all', label: 'Все' },
]

const NEXT: Record<string, string | undefined> = {
  new: 'accepted',
  accepted: 'cooking',
  cooking: 'delivering',
  delivering: 'done',
}

export function AdminOrdersPage() {
  const [filter, setFilter] = useState('active')
  const { data, error, loading, reload, setData } = usePoll(
    () => getOrders({ scope: 'all', status: filter }),
    7000,
  )
  const [busyId, setBusyId] = useState<number | null>(null)

  useEffect(() => {
    void reload()
    // eslint-disable-next-line react-hooks/exhaustive-deps -- только смена фильтра
  }, [filter])

  if (loading && !data) return <Loading />
  if (error && !data) return <ErrorBlock message={error} onRetry={reload} />

  const orders = data?.orders ?? []

  const setStatus = async (order: Order, status: string) => {
    if (busyId) return
    setBusyId(order.id)
    try {
      const res = await patchOrder(order.id, status)
      setData({
        orders: orders.map((o) => (o.id === order.id ? res.order : o)),
      })
    } catch (err) {
      showAlert(err instanceof Error ? err.message : 'Ошибка')
    } finally {
      setBusyId(null)
    }
  }

  return (
    <div className="page">
      <h1>Заказы</h1>
      <p>
        <Link to="/admin/menu">Редактор меню →</Link>
      </p>
      <div className="chips">
        {FILTERS.map((f) => (
          <button
            key={f.key}
            type="button"
            className={filter === f.key ? 'active' : ''}
            onClick={() => setFilter(f.key)}
          >
            {f.label}
          </button>
        ))}
      </div>

      {!orders.length ? <p className="hint">Пусто</p> : null}
      {orders.map((o) => {
        const next = NEXT[o.status]
        return (
          <article key={o.id} className="admin-card">
            <div className="order-row-right" style={{ alignItems: 'flex-start' }}>
              <strong>№{o.id}</strong>
              <StatusBadge status={o.status} deliveryType={o.deliveryType} />
            </div>
            <p className="hint">{new Date(o.createdAt).toLocaleString('ru-RU')}</p>
            <ul className="cart-list">
              {o.items.map((it) => (
                <li key={it.id}>
                  <span>
                    {it.name} × {it.qty}
                  </span>
                  <span>{it.price * it.qty} ₽</span>
                </li>
              ))}
            </ul>
            <p>
              <strong>{o.total} ₽</strong> · {o.customerName}
            </p>
            <p>
              <a href={`tel:${o.phone}`}>{o.phone}</a>
            </p>
            <p>
              {o.deliveryType === 'delivery'
                ? `Адрес: ${o.address}`
                : 'Самовывоз'}
            </p>
            {o.comment ? <p>Комментарий: {o.comment}</p> : null}
            {o.notifyError ? (
              <p className="warn">Бот не доставил уведомление: {o.notifyError}</p>
            ) : null}
            {o.status !== 'done' && o.status !== 'cancelled' ? (
              <div className="admin-actions">
                {next ? (
                  <button
                    type="button"
                    className="btn-primary"
                    disabled={busyId === o.id}
                    onClick={() => void setStatus(o, next)}
                  >
                    Следующий шаг
                  </button>
                ) : null}
                <button
                  type="button"
                  className="btn-danger"
                  disabled={busyId === o.id}
                  onClick={() => void setStatus(o, 'cancelled')}
                >
                  Отменить
                </button>
              </div>
            ) : null}
          </article>
        )
      })}
    </div>
  )
}
