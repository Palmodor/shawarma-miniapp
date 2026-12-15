import { Link } from 'react-router'
import { getMenu } from '../api'
import { useCart } from '../cart'
import { ItemPhoto } from '../components/ItemPhoto'
import { ErrorBlock, Loading } from '../components/StateBlock'
import { usePoll } from '../hooks/usePoll'
import { haptic } from '../telegram'
import { useEffect } from 'react'

export function MenuPage() {
  const cart = useCart()
  const { data, error, loading, reload } = usePoll(() => getMenu())

  useEffect(() => {
    if (data) cart.syncMenu(data.items)
  }, [data, cart])

  if (loading && !data) return <Loading />
  if (error && !data) return <ErrorBlock message={error} onRetry={reload} />
  if (!data) return <Loading />

  return (
    <div className="page">
      <h1>Меню</h1>
      {data.categories.map((cat) => {
        const items = data.items.filter((i) => i.categoryId === cat.id)
        if (!items.length) return null
        return (
          <section key={cat.id} className="category">
            <h2>{cat.name}</h2>
            <div className="item-grid">
              {items.map((item) => (
                <article
                  key={item.id}
                  className={`item-card${item.isAvailable ? '' : ' unavailable'}`}
                >
                  <Link to={`/item/${item.id}`}>
                    <ItemPhoto src={item.photoUrl} alt={item.name} />
                    <div className="item-card-body">
                      <strong>{item.name}</strong>
                      <span className="price">{item.price} ₽</span>
                    </div>
                  </Link>
                  {item.isAvailable ? (
                    <button
                      type="button"
                      className="btn-add"
                      onClick={() => {
                        cart.add(item.id)
                        haptic('light')
                      }}
                    >
                      Добавить
                    </button>
                  ) : (
                    <span className="hint">Нет в наличии</span>
                  )}
                </article>
              ))}
            </div>
          </section>
        )
      })}
    </div>
  )
}
