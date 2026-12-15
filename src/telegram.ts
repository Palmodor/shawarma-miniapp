import type { DevMock } from './dev/mock'

export const tg = window.Telegram.WebApp
export const inTelegram = tg.initData !== ''

export function getDevMock(): DevMock | undefined {
  return window.__devMock
}

export function authHeader(): string | null {
  if (inTelegram) {
    return `tma ${tg.initData}`
  }
  if (import.meta.env.DEV) {
    const mock = getDevMock()
    if (mock?.user) {
      return `mock ${encodeURIComponent(JSON.stringify(mock.user))}`
    }
  }
  return null
}

export function haptic(type: 'light' | 'success' = 'light'): void {
  try {
    if (type === 'success') {
      tg.HapticFeedback?.notificationOccurred('success')
    } else {
      tg.HapticFeedback?.impactOccurred('light')
    }
  } catch {
    /* outside Telegram */
  }
}

export function showAlert(message: string): void {
  if (inTelegram) {
    tg.showAlert(message)
  } else {
    alert(message)
  }
}
