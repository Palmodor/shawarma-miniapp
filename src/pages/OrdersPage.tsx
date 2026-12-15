import { Link } from 'react-router'
import { getOrders } from '../api'
import { ErrorBlock, Loading } from '../components/StateBlock'
import { StatusBadge } from '../components/StatusBadge'
import { usePoll } from '../hooks/usePoll'

export function OrdersPage() {
  const { data, error, loading, reload } = usePoll(
    () => getOrders(),
    5000,
  )

  if (loading && !data) return <Loading />
  if (error && !data) return <ErrorBlock message={error} onRetry={reload} />

  const orders = data?.orders ?? []

  return (
    <div className="page">
      <h1>Мои заказы</h1>
      {!orders.length ? (
        <p className="hint">Заказов пока нет</p>
      ) : (
        <ul className="order-list">
          {orders.map((o) => (
            <li key={o.id}>
              <Link to={`/orders/${o.id}`} className="order-row">
                <div>
                  <strong>№{o.id}</strong>
                  <div className="hint">
                    {new Date(o.createdAt).toLocaleString('ru-RU')}
                  </div>
                </div>
                <div className="order-row-right">
                  <StatusBadge status={o.status} deliveryType={o.deliveryType} />
                  <span>{o.total} ₽</span>
                </div>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}
