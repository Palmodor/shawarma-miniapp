import { statusLabel } from '../types'

export function StatusBadge({
  status,
  deliveryType,
}: {
  status: string
  deliveryType?: string
}) {
  return (
    <span className={`status-badge status-${status}`}>
      {statusLabel(status, deliveryType)}
    </span>
  )
}
