import { useState } from 'react'
import { Link } from 'react-router'
import {
  createCategory,
  createItem,
  getMenu,
  patchCategory,
  patchItem,
} from '../../api'
import { ErrorBlock, Loading } from '../../components/StateBlock'
import { usePoll } from '../../hooks/usePoll'
import { showAlert } from '../../telegram'
import type { Category, MenuItem } from '../../types'

export function AdminMenuPage() {
  const { data, error, loading, reload } = usePoll(() => getMenu(true))
  const [catName, setCatName] = useState('')
  const [itemForm, setItemForm] = useState({
    categoryId: '',
    name: '',
    description: '',
    photoUrl: '',
    price: '',
  })

  if (loading && !data) return <Loading />
  if (error && !data) return <ErrorBlock message={error} onRetry={reload} />
  if (!data) return <Loading />

  const saveCategory = async () => {
    try {
      await createCategory({ name: catName.trim() })
      setCatName('')
      reload()
    } catch (err) {
      showAlert(err instanceof Error ? err.message : 'Ошибка')
    }
  }

  const renameCategory = async (cat: Category) => {
    const name = window.prompt('Новое название', cat.name)
    if (!name?.trim()) return
    try {
      await patchCategory(cat.id, { name: name.trim() })
      reload()
    } catch (err) {
      showAlert(err instanceof Error ? err.message : 'Ошибка')
    }
  }

  const hideCategory = async (cat: Category) => {
    try {
      await patchCategory(cat.id, { isHidden: !cat.isHidden })
      reload()
    } catch (err) {
      showAlert(err instanceof Error ? err.message : 'Ошибка')
    }
  }

  const saveItem = async () => {
    const price = Number(itemForm.price)
    const categoryId = Number(itemForm.categoryId)
    try {
      await createItem({
        categoryId,
        name: itemForm.name.trim(),
        description: itemForm.description.trim(),
        photoUrl: itemForm.photoUrl.trim(),
        price,
      })
      setItemForm({
        categoryId: itemForm.categoryId,
        name: '',
        description: '',
        photoUrl: '',
        price: '',
      })
      reload()
    } catch (err) {
      showAlert(err instanceof Error ? err.message : 'Ошибка')
    }
  }

  const editItem = async (item: MenuItem) => {
    const name = window.prompt('Название', item.name)
    if (name === null) return
    const description = window.prompt('Описание', item.description)
    if (description === null) return
    const priceRaw = window.prompt('Цена', String(item.price))
    if (priceRaw === null) return
    const photoUrl = window.prompt('Фото https://', item.photoUrl)
    if (photoUrl === null) return
    const price = Number(priceRaw)
    try {
      await patchItem(item.id, {
        name: name.trim(),
        description: description.trim(),
        price,
        photoUrl: photoUrl.trim(),
      })
      reload()
    } catch (err) {
      showAlert(err instanceof Error ? err.message : 'Ошибка')
    }
  }

  const toggleAvailable = async (item: MenuItem) => {
    try {
      await patchItem(item.id, { isAvailable: !item.isAvailable })
      reload()
    } catch (err) {
      showAlert(err instanceof Error ? err.message : 'Ошибка')
    }
  }

  const hideItem = async (item: MenuItem) => {
    try {
      await patchItem(item.id, { isHidden: !item.isHidden })
      reload()
    } catch (err) {
      showAlert(err instanceof Error ? err.message : 'Ошибка')
    }
  }

  return (
    <div className="page">
      <h1>Меню</h1>
      <p>
        <Link to="/admin">← К заказам</Link>
      </p>

      <h2>Категории</h2>
      {data.categories.map((cat) => (
        <div key={cat.id} className="admin-card">
          <strong>
            {cat.name}
            {cat.isHidden ? ' (скрыта)' : ''}
          </strong>
          <div className="admin-actions">
            <button type="button" className="btn-secondary" onClick={() => void renameCategory(cat)}>
              Переименовать
            </button>
            <button type="button" className="btn-secondary" onClick={() => void hideCategory(cat)}>
              {cat.isHidden ? 'Показать' : 'Скрыть'}
            </button>
          </div>
        </div>
      ))}
      <label className="field">
        Новая категория
        <input value={catName} onChange={(e) => setCatName(e.target.value)} />
      </label>
      <button type="button" className="btn-primary" onClick={() => void saveCategory()}>
        Создать категорию
      </button>

      <h2>Блюда</h2>
      {data.items.map((item) => (
        <div key={item.id} className="admin-card">
          <strong>
            {item.name} — {item.price} ₽
          </strong>
          <div className="hint">
            {item.isHidden ? 'скрыто · ' : ''}
            {item.isAvailable ? 'в наличии' : 'нет в наличии'}
          </div>
          <div className="admin-actions">
            <button type="button" className="btn-secondary" onClick={() => void editItem(item)}>
              Изменить
            </button>
            <button type="button" className="btn-secondary" onClick={() => void toggleAvailable(item)}>
              {item.isAvailable ? 'Нет в наличии' : 'В наличии'}
            </button>
            <button type="button" className="btn-secondary" onClick={() => void hideItem(item)}>
              {item.isHidden ? 'Показать' : 'Скрыть'}
            </button>
          </div>
        </div>
      ))}

      <h2>Новое блюдо</h2>
      <label className="field">
        Категория
        <select
          value={itemForm.categoryId}
          onChange={(e) => setItemForm({ ...itemForm, categoryId: e.target.value })}
        >
          <option value="">Выберите</option>
          {data.categories.map((c) => (
            <option key={c.id} value={c.id}>
              {c.name}
            </option>
          ))}
        </select>
      </label>
      <label className="field">
        Название
        <input
          value={itemForm.name}
          onChange={(e) => setItemForm({ ...itemForm, name: e.target.value })}
        />
      </label>
      <label className="field">
        Описание
        <input
          value={itemForm.description}
          onChange={(e) => setItemForm({ ...itemForm, description: e.target.value })}
        />
      </label>
      <label className="field">
        Цена
        <input
          value={itemForm.price}
          onChange={(e) => setItemForm({ ...itemForm, price: e.target.value })}
          inputMode="numeric"
        />
      </label>
      <label className="field">
        Фото (https://)
        <input
          value={itemForm.photoUrl}
          onChange={(e) => setItemForm({ ...itemForm, photoUrl: e.target.value })}
        />
      </label>
      <button type="button" className="btn-primary" onClick={() => void saveItem()}>
        Создать блюдо
      </button>
    </div>
  )
}
