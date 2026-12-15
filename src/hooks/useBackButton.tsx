import { useEffect } from 'react'
import { useNavigate } from 'react-router'
import { inTelegram, tg } from '../telegram'

export function useBackButton(enabled = true): void {
  const navigate = useNavigate()

  useEffect(() => {
    if (!enabled) return
    if (!inTelegram) return

    const handler = () => {
      navigate(-1)
    }
    tg.BackButton.show()
    tg.BackButton.onClick(handler)
    return () => {
      tg.BackButton.offClick(handler)
      tg.BackButton.hide()
    }
  }, [enabled, navigate])
}

export function BackLink({ to = -1 as const }: { to?: number | string }) {
  const navigate = useNavigate()
  if (inTelegram) return null
  return (
    <button
      type="button"
      className="back-link"
      onClick={() => {
        if (typeof to === 'number') navigate(to)
        else navigate(to)
      }}
    >
      ← Назад
    </button>
  )
}
