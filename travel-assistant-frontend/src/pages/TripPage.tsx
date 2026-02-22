import { useState, useEffect, useCallback } from 'react'
import FlightCard, { type FlightInfo } from '../components/FlightCard'
import TransportCard, {
  type TransportInfo,
  type TransportMode,
} from '../components/TransportCard'
import TripItemCard, { type TripItem } from '../components/TripItemCard'
import type { Spot, SpotCategory } from '../types/spot'
import './TripPage.css'

const SPOT_CATEGORY_ORDER: SpotCategory[] = ['食', '衣', '住', '行']

export type DayDestination = { day: number; value: string }

/** 與後端一致的單筆行程 payload（儲存／載入用） */
export type TripPayload = {
  id?: string
  name?: string
  dateFrom: string
  dateTo: string
  location: string
  days: DayDestination[]
  outboundFlight: FlightInfo
  returnFlight: FlightInfo
  tripItemsByDay: TripItem[][]
  transportBetweenByDay: TransportInfo[][]
}

/** 列表摘要（GET /api/trips） */
export type TripSummary = {
  id: string
  name?: string
  location?: string
  dateFrom?: string
  dateTo?: string
  updatedAt?: string
}

const emptyFlight: FlightInfo = {
  flightNo: '',
  terminal: '',
  departTime: '',
  arriveTime: '',
}

const emptyTransport: TransportInfo = {
  mode: 'drive',
  durationMinutes: '',
}

function newTripItem(): TripItem {
  return {
    id: crypto.randomUUID?.() ?? `t-${Date.now()}`,
    departTime: '',
    name: '',
    address: '',
    notes: '',
    mapsUrl: '',
  }
}

function newTripItemFromSpot(spot: Spot): TripItem {
  return {
    ...newTripItem(),
    name: spot.name,
    address: spot.address,
    notes: spot.notes,
  }
}

type TripPageProps = {
  spots?: Spot[]
  pendingSpotForTrip?: Spot | null
  onConsumePendingSpot?: () => void
}

const apiBase = (): string =>
  (import.meta.env.VITE_API_BASE_URL ?? '').replace(/\/$/, '')

const TRIP_DRAFT_KEY = 'travel_assistant_trip_draft'

function loadDraft(): { payload: TripPayload & { name?: string }; currentTripId: string | null } | null {
  try {
    const raw = localStorage.getItem(TRIP_DRAFT_KEY)
    if (!raw) return null
    return JSON.parse(raw) as { payload: TripPayload & { name?: string }; currentTripId: string | null }
  } catch {
    return null
  }
}

function saveDraft(payload: TripPayload & { name?: string }, currentTripId: string | null): void {
  try {
    localStorage.setItem(TRIP_DRAFT_KEY, JSON.stringify({ payload, currentTripId }))
  } catch {
    /* ignore */
  }
}

export default function TripPage({
  spots = [],
  pendingSpotForTrip = null,
  onConsumePendingSpot,
}: TripPageProps) {
  const [dateFrom, setDateFrom] = useState('')
  const [dateTo, setDateTo] = useState('')
  const [location, setLocation] = useState('')
  const [days, setDays] = useState<DayDestination[]>([
    { day: 1, value: '' },
    { day: 2, value: '' },
  ])
  const [dayView, setDayView] = useState<number>(1)
  const [outboundFlight, setOutboundFlight] = useState<FlightInfo>(emptyFlight)
  const [returnFlight, setReturnFlight] = useState<FlightInfo>(emptyFlight)
  const [tripItemsByDay, setTripItemsByDay] = useState<TripItem[][]>([[], []])
  const [transportBetweenByDay, setTransportBetweenByDay] = useState<TransportInfo[][]>([[], []])
  const [tripName, setTripName] = useState('')
  const [currentTripId, setCurrentTripId] = useState<string | null>(null)
  const [savedTripsList, setSavedTripsList] = useState<TripSummary[]>([])
  const [loadListOpen, setLoadListOpen] = useState(false)
  const [importSpotsModalOpen, setImportSpotsModalOpen] = useState(false)
  const [addTripItemModalOpen, setAddTripItemModalOpen] = useState(false)
  const [newTripItemDraft, setNewTripItemDraft] = useState<TripItem | null>(null)
  const [saveStatus, setSaveStatus] = useState<'idle' | 'saving' | 'ok' | 'error'>('idle')
  const [loadListLoading, setLoadListLoading] = useState(false)
  const tripItems = tripItemsByDay[dayView - 1] ?? []
  const transportBetween = transportBetweenByDay[dayView - 1] ?? []

  const addDay = () => {
    setDays((d) => [...d, { day: d.length + 1, value: '' }])
    setTripItemsByDay((prev) => [...prev, []])
    setTransportBetweenByDay((prev) => [...prev, []])
  }

  const updateDay = (index: number, value: string) => {
    setDays((d) =>
      d.map((x, i) => (i === index ? { ...x, value } : x))
    )
  }

  const addTripItem = () => {
    const dayIndex = dayView - 1
    setTripItemsByDay((prev) => {
      const next = [...prev]
      next[dayIndex] = [...(next[dayIndex] ?? []), newTripItem()]
      return next
    })
    setTransportBetweenByDay((prev) => {
      const next = [...prev]
      next[dayIndex] = [...(next[dayIndex] ?? []), { ...emptyTransport }]
      return next
    })
  }

  const addTripItemFromSpot = (spot: Spot) => {
    const dayIndex = dayView - 1
    setTripItemsByDay((prev) => {
      const next = [...prev]
      next[dayIndex] = [...(next[dayIndex] ?? []), newTripItemFromSpot(spot)]
      return next
    })
    setTransportBetweenByDay((prev) => {
      const next = [...prev]
      next[dayIndex] = [...(next[dayIndex] ?? []), { ...emptyTransport }]
      return next
    })
  }

  const addTripItemWithItem = (item: TripItem) => {
    const dayIndex = dayView - 1
    setTripItemsByDay((prev) => {
      const next = [...prev]
      next[dayIndex] = [...(next[dayIndex] ?? []), item]
      return next
    })
    setTransportBetweenByDay((prev) => {
      const next = [...prev]
      next[dayIndex] = [...(next[dayIndex] ?? []), { ...emptyTransport }]
      return next
    })
    setAddTripItemModalOpen(false)
    setNewTripItemDraft(null)
  }

  const openAddTripItemModal = () => {
    setNewTripItemDraft(newTripItem())
    setAddTripItemModalOpen(true)
  }

  const updateTripItem = (index: number, item: TripItem) => {
    const dayIndex = dayView - 1
    setTripItemsByDay((prev) => {
      const next = [...prev]
      const list = next[dayIndex] ?? []
      next[dayIndex] = list.map((x, i) => (i === index ? item : x))
      return next
    })
  }

  const removeTripItem = (index: number) => {
    const dayIndex = dayView - 1
    setTripItemsByDay((prev) => {
      const next = [...prev]
      next[dayIndex] = (next[dayIndex] ?? []).filter((_, i) => i !== index)
      return next
    })
    setTransportBetweenByDay((prev) => {
      const next = [...prev]
      next[dayIndex] = (next[dayIndex] ?? []).filter((_, i) => i !== index)
      return next
    })
  }

  const updateTransport = (index: number, t: TransportInfo) => {
    const dayIndex = dayView - 1
    setTransportBetweenByDay((prev) => {
      const next = [...prev]
      const list = next[dayIndex] ?? []
      next[dayIndex] = list.map((x, i) => (i === index ? t : x))
      return next
    })
  }

  const buildPayload = useCallback((): TripPayload & { name?: string } => {
    const name =
      tripName.trim() || location.trim() || days[0]?.value?.trim() || undefined
    return {
      name,
      dateFrom,
      dateTo,
      location,
      days,
      outboundFlight,
      returnFlight,
      tripItemsByDay,
      transportBetweenByDay,
    }
  }, [
    tripName,
    dateFrom,
    dateTo,
    location,
    days,
    outboundFlight,
    returnFlight,
    tripItemsByDay,
    transportBetweenByDay,
  ])

  const handleSave = async () => {
    const base = apiBase()
    const url = base ? `${base}/api/trips` : '/api/trips'
    const payload = buildPayload()
    setSaveStatus('saving')
    try {
      let savedId: string | null = currentTripId
      if (currentTripId) {
        const res = await fetch(`${url}/${currentTripId}`, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload),
        })
        if (!res.ok) {
          const err = await res.json().catch(() => ({}))
          throw new Error((err as { error?: string }).error || res.statusText)
        }
        setSaveStatus('ok')
      } else {
        const res = await fetch(url, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload),
        })
        if (!res.ok) {
          const err = await res.json().catch(() => ({}))
          throw new Error((err as { error?: string }).error || res.statusText)
        }
        const data = (await res.json()) as { id: string }
        savedId = data.id
        setCurrentTripId(data.id)
        setSaveStatus('ok')
      }
      saveDraft(payload, savedId)
      setTimeout(() => setSaveStatus('idle'), 2000)
    } catch (e) {
      setSaveStatus('error')
      setTimeout(() => setSaveStatus('idle'), 3000)
      console.error(e)
    }
  }

  const fetchTripsList = useCallback(async () => {
    const base = apiBase()
    const url = base ? `${base}/api/trips` : '/api/trips'
    setLoadListLoading(true)
    try {
      const res = await fetch(url)
      if (!res.ok) throw new Error('無法取得列表')
      const list = (await res.json()) as TripSummary[]
      setSavedTripsList(list)
      setLoadListOpen(true)
    } catch (e) {
      console.error(e)
      setSavedTripsList([])
      setLoadListOpen(true)
    } finally {
      setLoadListLoading(false)
    }
  }, [])

  const loadTripById = useCallback(
    async (id: string) => {
      const base = apiBase()
      const url = base ? `${base}/api/trips` : '/api/trips'
      try {
        const res = await fetch(`${url}/${id}`)
        if (!res.ok) throw new Error('無法載入行程')
        const data = (await res.json()) as TripPayload & { id: string }
        setDateFrom(data.dateFrom ?? '')
        setDateTo(data.dateTo ?? '')
        setLocation(data.location ?? '')
        setDays(
          Array.isArray(data.days) && data.days.length > 0
            ? data.days
            : [{ day: 1, value: '' }, { day: 2, value: '' }]
        )
        setOutboundFlight(data.outboundFlight ?? emptyFlight)
        setReturnFlight(data.returnFlight ?? emptyFlight)
        setTripItemsByDay(
          Array.isArray(data.tripItemsByDay) && data.tripItemsByDay.length > 0
            ? data.tripItemsByDay
            : [[], []]
        )
        setTransportBetweenByDay(
          Array.isArray(data.transportBetweenByDay) && data.transportBetweenByDay.length > 0
            ? data.transportBetweenByDay
            : [[], []]
        )
        setTripName((data as TripPayload).name ?? '')
        setCurrentTripId(data.id ?? id)
        const loadedDays = Array.isArray(data.days) ? data.days : [{ day: 1, value: '' }, { day: 2, value: '' }]
        const dayCount = loadedDays.length
        setDayView((v) => (v > dayCount ? dayCount : v))
        setLoadListOpen(false)
        saveDraft(
          {
            ...data,
            name: (data as TripPayload).name,
            dateFrom: data.dateFrom ?? '',
            dateTo: data.dateTo ?? '',
            location: data.location ?? '',
            days: Array.isArray(data.days) ? data.days : [{ day: 1, value: '' }, { day: 2, value: '' }],
            outboundFlight: data.outboundFlight ?? emptyFlight,
            returnFlight: data.returnFlight ?? emptyFlight,
            tripItemsByDay: Array.isArray(data.tripItemsByDay) ? data.tripItemsByDay : [[], []],
            transportBetweenByDay: Array.isArray(data.transportBetweenByDay) ? data.transportBetweenByDay : [[], []],
          },
          data.id ?? id
        )
      } catch (e) {
        console.error(e)
      }
    },
    []
  )

  useEffect(() => {
    const draft = loadDraft()
    if (draft?.payload) {
      const p = draft.payload
      setDateFrom(p.dateFrom ?? '')
      setDateTo(p.dateTo ?? '')
      setLocation(p.location ?? '')
      setTripName(p.name ?? '')
      setDays(
        Array.isArray(p.days) && p.days.length > 0
          ? p.days
          : [{ day: 1, value: '' }, { day: 2, value: '' }]
      )
      setOutboundFlight(p.outboundFlight ?? emptyFlight)
      setReturnFlight(p.returnFlight ?? emptyFlight)
      const items = Array.isArray(p.tripItemsByDay) ? p.tripItemsByDay : [[], []]
      const transport = Array.isArray(p.transportBetweenByDay) ? p.transportBetweenByDay : [[], []]
      setTripItemsByDay(items)
      setTransportBetweenByDay(transport)
      if (draft.currentTripId != null) setCurrentTripId(draft.currentTripId)
      const dayCount = p.days?.length ?? 2
      setDayView((v) => (v > dayCount ? dayCount : v))
    }
  }, [])

  useEffect(() => {
    if (!pendingSpotForTrip || !onConsumePendingSpot) return
    const dayIndex = dayView - 1
    setTripItemsByDay((prev) => {
      const next = [...prev]
      next[dayIndex] = [...(next[dayIndex] ?? []), newTripItemFromSpot(pendingSpotForTrip)]
      return next
    })
    setTransportBetweenByDay((prev) => {
      const next = [...prev]
      next[dayIndex] = [...(next[dayIndex] ?? []), { ...emptyTransport }]
      return next
    })
    onConsumePendingSpot()
  }, [pendingSpotForTrip, onConsumePendingSpot, dayView])

  const fetchDuration = async (
    mode: 'drive' | 'walk',
    from: string,
    to: string
  ): Promise<number | null> => {
    const modeParam = mode === 'walk' ? 'walk' : 'drive'
    const base = apiBase()
    const url = base
      ? `${base}/api/directions?from=${encodeURIComponent(from)}&to=${encodeURIComponent(to)}&mode=${modeParam}`
      : `/api/directions?from=${encodeURIComponent(from)}&to=${encodeURIComponent(to)}&mode=${modeParam}`
    const res = await fetch(url)
    const data = await res.json()
    if (data.durationMinutes != null) return data.durationMinutes
    return null
  }

  return (
    <div className="trip-page">
      <header className="trip-header">
        <h2>行程</h2>
        <div className="day-tabs" role="tablist" aria-label="選擇日期">
          {days.map((d) => (
            <button
              key={d.day}
              type="button"
              role="tab"
              aria-selected={dayView === d.day}
              className={dayView === d.day ? 'day-tab active' : 'day-tab'}
              onClick={() => setDayView(d.day)}
            >
              Day {d.day}
            </button>
          ))}
        </div>
      </header>

      <section className="trip-meta">
        <div className="field">
          <label>行程名稱</label>
          <input
            type="text"
            value={tripName}
            onChange={(e) => setTripName(e.target.value)}
            placeholder="例如：東京 2025"
            aria-label="行程名稱"
          />
        </div>
        <div className="field">
          <label>旅遊日期</label>
          <div className="date-range">
            <input
              type="date"
              value={dateFrom}
              onChange={(e) => setDateFrom(e.target.value)}
              placeholder="開始"
              aria-label="開始日期"
            />
            <span>～</span>
            <input
              type="date"
              value={dateTo}
              onChange={(e) => setDateTo(e.target.value)}
              placeholder="結束"
              aria-label="結束日期"
            />
          </div>
        </div>
        <div className="field">
          <label>旅遊地點</label>
          <input
            type="text"
            value={location}
            onChange={(e) => setLocation(e.target.value)}
            placeholder="輸入旅遊地點"
            aria-label="旅遊地點"
          />
        </div>
      </section>

      <section className="trip-days">
        <h3>每日目的地</h3>
        {days.map((d, i) => (
          <div key={d.day} className="day-row">
            <span className="day-label">Day {d.day}</span>
            <input
              type="text"
              value={d.value}
              onChange={(e) => updateDay(i, e.target.value)}
              placeholder="輸入目的地"
              aria-label={`Day ${d.day} 目的地`}
            />
          </div>
        ))}
        <button type="button" className="add-day" onClick={addDay} aria-label="新增一天">
          +
        </button>
      </section>

      {dayView === 1 && (
        <FlightCard
          title="出發航班資訊"
          value={outboundFlight}
          onChange={setOutboundFlight}
        />
      )}
      {dayView === days.length && (
        <FlightCard
          title="回程航班資訊"
          value={returnFlight}
          onChange={setReturnFlight}
        />
      )}

      <section className="trip-items-section">
        <div className="trip-items-header">
          <h3>行程</h3>
          <div className="trip-items-actions">
            {spots.length > 0 && (
              <button
                type="button"
                className="import-from-spots-btn"
                onClick={() => setImportSpotsModalOpen(true)}
                aria-label="從景點匯入"
              >
                從景點匯入
              </button>
            )}
            <button
              type="button"
              className="add-trip-item"
              onClick={openAddTripItemModal}
              aria-label="新增行程"
            >
              新增行程
            </button>
          </div>
        </div>
        {tripItems.map((item, i) => (
          <div key={item.id}>
            <TripItemCard
              item={item}
              onChange={(updated) => updateTripItem(i, updated)}
              onRemove={() => removeTripItem(i)}
              spots={spots.length > 0 ? spots : undefined}
              onImportSpot={
                spots.length > 0
                  ? (spot) =>
                      updateTripItem(i, {
                        ...item,
                        name: spot.name,
                        address: spot.address,
                        notes: spot.notes,
                      })
                  : undefined
              }
            />
            {i < transportBetween.length && (
              <TransportCard
                value={transportBetween[i] ?? emptyTransport}
                onChange={(t) => updateTransport(i, t)}
                fromAddress={tripItems[i]?.address}
                toAddress={tripItems[i + 1]?.address}
                onFetchDuration={fetchDuration}
              />
            )}
          </div>
        ))}
      </section>

      <footer className="trip-actions">
        <button
          type="button"
          className="load-saved-btn"
          onClick={fetchTripsList}
          disabled={loadListLoading}
        >
          {loadListLoading ? '載入中…' : '載入已儲存'}
        </button>
        <button
          type="button"
          className="save-btn"
          onClick={handleSave}
          disabled={saveStatus === 'saving'}
        >
          {saveStatus === 'saving' ? '儲存中…' : saveStatus === 'ok' ? '已儲存' : 'Save'}
        </button>
      </footer>

      {loadListOpen && (
        <div
          className="load-list-overlay"
          role="dialog"
          aria-modal="true"
          aria-label="選擇要載入的行程"
        >
          <div className="load-list-modal">
            <div className="load-list-header">
              <h3>已儲存的行程</h3>
              <button
                type="button"
                className="load-list-close"
                onClick={() => setLoadListOpen(false)}
                aria-label="關閉"
              >
                ×
              </button>
            </div>
            <div className="load-list-body">
              {savedTripsList.length === 0 ? (
                <p className="load-list-empty">尚無儲存的行程</p>
              ) : (
                <ul className="load-list-list">
                  {savedTripsList.map((t) => (
                    <li key={t.id}>
                      <button
                        type="button"
                        className="load-list-item"
                        onClick={() => loadTripById(t.id)}
                      >
                        <span className="load-list-item-title">
                          {t.name || t.location || `行程 ${t.id.slice(0, 8)}`}
                        </span>
                        {(t.dateFrom || t.dateTo) && (
                          <span className="load-list-item-meta">
                            {[t.dateFrom, t.dateTo].filter(Boolean).join('～')}
                          </span>
                        )}
                      </button>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </div>
        </div>
      )}

      {addTripItemModalOpen && newTripItemDraft && (
        <div
          className="add-trip-item-overlay"
          role="dialog"
          aria-modal="true"
          aria-label="新增行程"
        >
          <div className="add-trip-item-modal">
            <div className="add-trip-item-modal-header">
              <h3>新增行程</h3>
              <button
                type="button"
                className="add-trip-item-modal-close"
                onClick={() => {
                  setAddTripItemModalOpen(false)
                  setNewTripItemDraft(null)
                }}
                aria-label="關閉"
              >
                ×
              </button>
            </div>
            <div className="add-trip-item-modal-body">
              <TripItemCard
                item={newTripItemDraft}
                onChange={setNewTripItemDraft}
                onRemove={() => {
                  setAddTripItemModalOpen(false)
                  setNewTripItemDraft(null)
                }}
                spots={spots.length > 0 ? spots : undefined}
                onImportSpot={
                  spots.length > 0
                    ? (spot) =>
                        setNewTripItemDraft((prev) =>
                          prev
                            ? { ...prev, name: spot.name, address: spot.address, notes: spot.notes }
                            : prev
                        )
                    : undefined
                }
                isInModal
              />
            </div>
            <div className="add-trip-item-modal-footer">
              <button
                type="button"
                className="add-trip-item-modal-cancel"
                onClick={() => {
                  setAddTripItemModalOpen(false)
                  setNewTripItemDraft(null)
                }}
              >
                取消
              </button>
              <button
                type="button"
                className="add-trip-item-modal-confirm"
                onClick={() => addTripItemWithItem(newTripItemDraft)}
              >
                加入行程
              </button>
            </div>
          </div>
        </div>
      )}

      {importSpotsModalOpen && (
        <div
          className="import-spots-overlay"
          role="dialog"
          aria-modal="true"
          aria-label="從景點匯入"
        >
          <div className="import-spots-modal">
            <div className="import-spots-header">
              <h3>從景點匯入</h3>
              <button
                type="button"
                className="import-spots-close"
                onClick={() => setImportSpotsModalOpen(false)}
                aria-label="關閉"
              >
                ×
              </button>
            </div>
            <div className="import-spots-body">
              {SPOT_CATEGORY_ORDER.map((cat) => {
                const spotsInCat = spots.filter((s) => s.category === cat)
                if (spotsInCat.length === 0) return null
                return (
                  <section key={cat} className="import-spots-category">
                    <h4 className="import-spots-category-title">{cat}</h4>
                    <div className="import-spots-cards">
                      {spotsInCat.map((spot) => (
                        <div key={spot.id} className="import-spots-card">
                          <span className="import-spots-card-cat">{spot.category}</span>
                          <span className="import-spots-card-name">{spot.name || '未命名'}</span>
                          {spot.address ? (
                            <span className="import-spots-card-address">{spot.address}</span>
                          ) : null}
                          <button
                            type="button"
                            className="import-spots-card-add"
                            onClick={() => {
                              addTripItemFromSpot(spot)
                              setImportSpotsModalOpen(false)
                            }}
                          >
                            加入行程
                          </button>
                        </div>
                      ))}
                    </div>
                  </section>
                )
              })}
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
