import { useEffect, useState, useCallback } from 'react'
import './App.css'
import TripPage from './pages/TripPage'
import SpotsPage from './pages/SpotsPage'
import ItemsPage from './pages/ItemsPage'
import type { Spot } from './types/spot'

const API_BASE = import.meta.env.VITE_API_BASE_URL ?? ''

function App() {
  const [tab, setTab] = useState<'trip' | 'spots' | 'items'>('trip')
  const [backendOk, setBackendOk] = useState<boolean | null>(null)
  const [pendingSpotForTrip, setPendingSpotForTrip] = useState<Spot | null>(null)
  const [spots, setSpots] = useState<Spot[]>([])

  const handleAddSpotToTrip = (spot: Spot) => {
    setPendingSpotForTrip(spot)
    setTab('trip')
  }

  const addSpot = useCallback((raw: Omit<Spot, 'id'>) => {
    const spot: Spot = {
      ...raw,
      id: crypto.randomUUID?.() ?? `s-${Date.now()}`,
    }
    setSpots((prev) => [...prev, spot])
  }, [])

  const updateSpot = useCallback((updated: Spot) => {
    setSpots((prev) =>
      prev.map((s) => (s.id === updated.id ? updated : s))
    )
  }, [])

  const removeSpot = useCallback((id: string) => {
    setSpots((prev) => prev.filter((s) => s.id !== id))
  }, [])

  useEffect(() => {
    const url = API_BASE ? `${API_BASE.replace(/\/$/, '')}/api/health` : '/api/health'
    fetch(url)
      .then((r) => r.ok)
      .then(setBackendOk)
      .catch(() => setBackendOk(false))
  }, [])

  const pageTitle = tab === 'trip' ? '行程' : tab === 'spots' ? '景點' : '必帶物品'

  return (
    <div className="app">
      {backendOk === false && (
        <div className="banner banner-error" role="alert">
          後端連線失敗，請確認 travel-assistant-backend 已執行 yarn dev（port 3000）
        </div>
      )}
      {backendOk === true && (
        <div className="banner banner-ok">後端已連線</div>
      )}
      <header className="header">
        <h1>旅遊助手</h1>
        <span className="header-page-title" aria-hidden="true">{pageTitle}</span>
      </header>
      <main className="main">
        <div className={tab === 'trip' ? 'page-visible' : 'page-hidden'} aria-hidden={tab !== 'trip'}>
          <TripPage
            spots={spots}
            pendingSpotForTrip={pendingSpotForTrip}
            onConsumePendingSpot={() => setPendingSpotForTrip(null)}
          />
        </div>
        <div className={tab === 'spots' ? 'page-visible' : 'page-hidden'} aria-hidden={tab !== 'spots'}>
          <SpotsPage
            spots={spots}
            onAddSpot={addSpot}
            onUpdateSpot={updateSpot}
            onRemoveSpot={removeSpot}
            onAddToTrip={handleAddSpotToTrip}
          />
        </div>
        <div className={tab === 'items' ? 'page-visible' : 'page-hidden'} aria-hidden={tab !== 'items'}>
          <ItemsPage />
        </div>
      </main>
      <nav className="nav-bottom" role="navigation" aria-label="主要導航">
        <button
          type="button"
          className={tab === 'trip' ? 'active' : ''}
          onClick={() => setTab('trip')}
        >
          行程
        </button>
        <button
          type="button"
          className={tab === 'spots' ? 'active' : ''}
          onClick={() => setTab('spots')}
        >
          景點
        </button>
        <button
          type="button"
          className={tab === 'items' ? 'active' : ''}
          onClick={() => setTab('items')}
        >
          必帶物品
        </button>
      </nav>
    </div>
  )
}

export default App
