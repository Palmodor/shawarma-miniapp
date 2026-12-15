import { useParams } from 'react-router'
import { getMenu } from '../api'
import { useCart } from '../cart'
import { ItemPhoto } from '../components/ItemPhoto'
import { MainButton } from '../components/MainButton'
import { ErrorBlock, Loading } from '../components/StateBlock'
import { BackLink, useBackButton } from '../hooks/useBackButton'
import { usePoll } from '../hooks/usePoll'
import { haptic } from '../telegram'
import { useEffect } from 'react'

export function ItemPage() {
  useBackButton(true)
  const { id } = useParams()
  const itemId = Number(id)
  const cart = useCart()
  const { data, error, loading, reload } = usePoll(() => getMenu())

  useEffect(() => {
    if (data) cart.syncMenu(data.items)
  }, [data, cart.syncMenu])

  if (loading && !data) return <Loading />
  if (error && !data) return <ErrorBlock message={error} onRetry={reload} />
  const item = data?.items.find((i) => i.id === itemId)
  if (!item) {
    return <ErrorBlock message="Блюдо не найдено" onRetry={reload} />
  }

  return (
    <div className="page">
      <BackLink />
      <ItemPhoto src={item.photoUrl} alt={item.name} />
      <h1>{item.name}</h1>
      <p className="hint">{item.description || 'Без описания'}</p>
      <p className="price big">{item.price} ₽</p>
      {!item.isAvailable ? <p className="hint">Нет в наличии</p> : null}
      <MainButton
        text="Добавить в корзину"
        visible={item.isAvailable}
        onClick={() => {
          cart.add(item.id)
          haptic('light')
        }}
      />
    </div>
  )
}
