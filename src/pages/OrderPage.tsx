import { useEffect, useState } from 'react'
import { useParams } from 'react-router'
import { getOrder, patchOrder } from '../api'
import { ErrorBlock, Loading } from '../components/StateBlock'
import { StatusBadge } from '../components/StatusBadge'
import { BackLink, useBackButton } from '../hooks/useBackButton'
import { usePoll } from '../hooks/usePoll'
import { showAlert } from '../telegram'

export function OrderPage() {
  useBackButton(true)
  const { id } = useParams()
  const orderId = Number(id)
  const [busy, setBusy] = useState(false)
  const [intervalMs, setIntervalMs] = useState<number | undefined>(5000)

  const { data, error, loading, reload, setData } = usePoll(
    () => getOrder(orderId),
    intervalMs,
  )

  const order = data?.order

  useEffect(() => {
    if (order && (order.status === 'done' || order.status === 'cancelled')) {
      setIntervalMs(undefined)
    }
  }, [order])

  if (loading && !order) return <Loading />
  if (error && !order) return <ErrorBlock message={error} onRetry={reload} />
  if (!order) return <ErrorBlock message="Заказ не найден" onRetry={reload} />

  const cancel = async () => {
    if (busy) return
    setBusy(true)
    try {
      const res = await patchOrder(order.id, 'cancelled')
      setData(res)
      setIntervalMs(undefined)
    } catch (err) {
      showAlert(err instanceof Error ? err.message : 'Ошибка')
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="page">
      <BackLink />
      <h1>Заказ №{order.id}</h1>
      <StatusBadge status={order.status} deliveryType={order.deliveryType} />
      <p className="hint">{new Date(order.createdAt).toLocaleString('ru-RU')}</p>

      <ul className="cart-list">
        {order.items.map((it) => (
          <li key={it.id}>
            <div>
              <strong>{it.name}</strong>
              <div className="hint">
                {it.price} ₽ × {it.qty}
              </div>
            </div>
            <span>{it.price * it.qty} ₽</span>
          </li>
        ))}
      </ul>

      <p>
        <strong>Итого: {order.total} ₽</strong>
      </p>
      <p>
        {order.deliveryType === 'delivery'
          ? `Доставка: ${order.address}`
          : 'Самовывоз'}
      </p>
      <p>
        Телефон: <a href={`tel:${order.phone}`}>{order.phone}</a>
      </p>
      {order.comment ? <p>Комментарий: {order.comment}</p> : null}

      {order.status === 'new' ? (
        <button
          type="button"
          className="btn-danger"
          disabled={busy}
          onClick={() => void cancel()}
        >
          Отменить
        </button>
      ) : null}
    </div>
  )
}
