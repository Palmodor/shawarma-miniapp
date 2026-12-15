export function Loading() {
  return <p className="state">Загрузка…</p>
}

export function ErrorBlock({
  message,
  onRetry,
}: {
  message: string
  onRetry: () => void
}) {
  return (
    <div className="state">
      <p>{message}</p>
      <button type="button" className="btn-secondary" onClick={onRetry}>
        Повторить
      </button>
    </div>
  )
}
