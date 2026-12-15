export type DevMock = {
  user: { id: number; first_name: string }
}

declare global {
  interface Window {
    __devMock?: DevMock
  }
}

const KEY = 'shawarma_mock_role'

export function setupMock(): void {
  const params = new URLSearchParams(window.location.search)
  const mock = params.get('mock')

  if (mock === 'off') {
    sessionStorage.removeItem(KEY)
    delete window.__devMock
    console.info('[mock] выключен')
    return
  }

  if (mock === 'client') {
    sessionStorage.setItem(KEY, 'client')
  } else if (mock === 'admin') {
    sessionStorage.setItem(KEY, 'admin')
  }

  const role = sessionStorage.getItem(KEY)
  if (role === 'client') {
    window.__devMock = { user: { id: 111111, first_name: 'Клиент' } }
    console.info('[mock] клиент id=111111')
  } else if (role === 'admin') {
    window.__devMock = { user: { id: 999999, first_name: 'Оператор' } }
    console.info('[mock] оператор id=999999')
  }

  if (params.get('theme') === 'dark') {
    const root = document.documentElement
    root.style.setProperty('--tg-theme-bg-color', '#1c1c1e')
    root.style.setProperty('--tg-theme-text-color', '#ffffff')
    root.style.setProperty('--tg-theme-hint-color', '#8e8e93')
    root.style.setProperty('--tg-theme-button-color', '#2aabee')
    root.style.setProperty('--tg-theme-button-text-color', '#ffffff')
    root.style.setProperty('--tg-theme-secondary-bg-color', '#2c2c2e')
    root.style.setProperty('--tg-theme-link-color', '#2aabee')
  }
}
