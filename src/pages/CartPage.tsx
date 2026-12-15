import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router'
import { createOrder, getMenu } from '../api'
import { useCart } from '../cart'
import { MainButton } from '../components/MainButton'
import { ErrorBlock, Loading } from '../components/StateBlock'
import { usePoll } from '../hooks/usePoll'
import { haptic, inTelegram, showAlert, tg } from '../telegram'

export function CartPage() {
  const cart = useCart()
  const navigate = useNavigate()
  const { data, error, loading, reload } = usePoll(() => getMenu())
  const [deliveryType, setDeliveryType] = useState<'delivery' | 'pickup'>(
    'delivery',
  )
  const [address, setAddress] = useState('')
  const [phone, setPhone] = useState('')
  const [comment, setComment] = useState('')
  const [formError, setFormError] = useState('')
  const [submitting, setSubmitting] = useState(false)

  useEffect(() => {
    if (data) cart.syncMenu(data.items)
  }, [data, cart.syncMenu])

  if (loading && !data) return <Loading />
  if (error && !data) return <ErrorBlock message={error} onRetry={reload} />

  const submit = async () => {
    if (submitting) return
    setFormError('')
    if (!cart.lines.length) {
      setFormError('Корзина пуста')
      return
    }
    if (deliveryType === 'delivery' && address.trim().length < 5) {
      setFormError('Укажите адрес доставки')
      return
    }
    const phoneClean = phone.replace(/[^\d+]/g, '')
    if (!/^\+?\d{10,15}$/.test(phoneClean)) {
      setFormError('Неверный телефон')
      return
    }

    if (inTelegram && !tg.initDataUnsafe.user?.allows_write_to_pm) {
      try {
        await tg.requestWriteAccess?.()
      } catch {
        /* отказ не блокирует */
      }
    }

    setSubmitting(true)
    try {
      const { order } = await createOrder({
        items: cart.lines.map((l) => ({ itemId: l.item.id, qty: l.qty })),
        deliveryType,
        address: deliveryType === 'delivery' ? address.trim() : undefined,
        phone: phoneClean,
        comment: comment.trim() || undefined,
      })
      cart.clear()
      haptic('success')
      navigate(`/orders/${order.id}`, { replace: true })
    } catch (err) {
      showAlert(err instanceof Error ? err.message : 'Ошибка')
    } finally {
      setSubmitting(false)
    }
  }

  const requestContact = () => {
    if (!inTelegram || !tg.isVersionAtLeast('6.9')) return
    tg.requestContact((_ok, res) => {
      if (res.status !== 'sent') return
      setPhone(res.responseUnsafe.contact.phone_number)
    })
  }

  return (
    <div className="page page-with-button">
      <h1>Корзина</h1>
      {!cart.lines.length ? (
        <p className="hint">Пока пусто</p>
      ) : (
        <ul className="cart-list">
          {cart.lines.map(({ item, qty }) => (
            <li key={item.id}>
              <div>
                <strong>{item.name}</strong>
                <div className="hint">
                  {item.price} ₽ × {qty} = {item.price * qty} ₽
                </div>
              </div>
              <div className="qty">
                <button type="button" onClick={() => cart.setQty(item.id, qty - 1)}>
                  −
                </button>
                <span>{qty}</span>
                <button
                  type="button"
                  onClick={() => {
                    cart.setQty(item.id, qty + 1)
                    haptic('light')
                  }}
                >
                  +
                </button>
              </div>
            </li>
          ))}
        </ul>
      )}

      <h2>Оформление</h2>
      <div className="segment">
        <button
          type="button"
          className={deliveryType === 'delivery' ? 'active' : ''}
          onClick={() => setDeliveryType('delivery')}
        >
          Доставка
        </button>
        <button
          type="button"
          className={deliveryType === 'pickup' ? 'active' : ''}
          onClick={() => {
            setDeliveryType('pickup')
            setAddress('')
          }}
        >
          Самовывоз
        </button>
      </div>

      {deliveryType === 'delivery' ? (
        <label className="field">
          Адрес
          <input
            value={address}
            onChange={(e) => setAddress(e.target.value)}
            placeholder="Улица, дом, кв."
          />
        </label>
      ) : null}

      <label className="field">
        Телефон
        <input
          type="tel"
          inputMode="tel"
          value={phone}
          onChange={(e) => setPhone(e.target.value)}
          placeholder="+79…"
        />
      </label>
      {inTelegram && tg.isVersionAtLeast('6.9') ? (
        <button type="button" className="btn-secondary" onClick={requestContact}>
          Из Telegram
        </button>
      ) : null}

      <label className="field">
        Комментарий
        <textarea
          value={comment}
          onChange={(e) => setComment(e.target.value.slice(0, 500))}
          rows={3}
        />
      </label>

      {formError ? <p className="form-error">{formError}</p> : null}

      <MainButton
        text={`Оформить заказ · ${cart.total} ₽`}
        disabled={!cart.lines.length}
        loading={submitting}
        onClick={() => void submit()}
      />
    </div>
  )
}
