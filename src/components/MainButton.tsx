import { useEffect, useRef } from 'react'
import { inTelegram, tg } from '../telegram'

type Props = {
  text: string
  onClick: () => void
  disabled?: boolean
  loading?: boolean
  visible?: boolean
}

export function MainButton({
  text,
  onClick,
  disabled = false,
  loading = false,
  visible = true,
}: Props) {
  const onClickRef = useRef(onClick)
  onClickRef.current = onClick

  useEffect(() => {
    if (!inTelegram || !visible) {
      if (inTelegram) tg.MainButton.hide()
      return
    }

    const handler = () => {
      onClickRef.current()
    }
    tg.MainButton.onClick(handler)
    tg.MainButton.setParams({
      text,
      is_visible: true,
      is_active: !disabled && !loading,
    })
    if (loading) tg.MainButton.showProgress()
    else tg.MainButton.hideProgress()

    return () => {
      tg.MainButton.offClick(handler)
      tg.MainButton.hideProgress()
      tg.MainButton.hide()
    }
  }, [text, disabled, loading, visible])

  if (inTelegram || !visible) return null

  return (
    <div className="main-button-fallback">
      <button
        type="button"
        className="btn-primary"
        disabled={disabled || loading}
        onClick={onClick}
      >
        {loading ? '…' : text}
      </button>
    </div>
  )
}
