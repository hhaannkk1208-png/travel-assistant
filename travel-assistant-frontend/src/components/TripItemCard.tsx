import { useState } from 'react'
import type { Spot } from '../types/spot'
import './TripItemCard.css'

export type TripItem = {
  id: string
  departTime: string
  name: string
  address: string
  notes: string
  mapsUrl: string
}

type Props = {
  item: TripItem
  onChange: (item: TripItem) => void
  onRemove: () => void
  spots?: Spot[]
  onImportSpot?: (spot: Spot) => void
  /** 在新增行程彈窗內使用時為 true，隱藏卡片標題與刪除鈕，由彈窗提供關閉/取消 */
  isInModal?: boolean
}

export default function TripItemCard({
  item,
  onChange,
  onRemove,
  spots,
  onImportSpot,
  isInModal = false,
}: Props) {
  const [editing, setEditing] = useState(false)
  const openMaps = () => {
    const url = item.mapsUrl || (item.address?.startsWith('http') ? item.address : `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(item.address)}`)
    if (url) window.open(url, '_blank')
  }

  const showCompact = !isInModal && !editing

  return (
    <section
      className={`trip-item-card ${showCompact ? 'trip-item-card--compact' : ''}`}
      aria-label={`行程：${item.name || '未命名'}`}
    >
      {isInModal ? null : (
        <div className="trip-item-card-header">
          {showCompact ? (
            <>
              <span className="trip-item-card-title">{item.name || '未命名'}</span>
              <button
                type="button"
                className="trip-item-card-remove"
                onClick={onRemove}
                aria-label="刪除此行程"
              >
                ×
              </button>
            </>
          ) : (
            <>
              <span className="trip-item-card-title">行程卡片</span>
              <button
                type="button"
                className="trip-item-card-remove"
                onClick={onRemove}
                aria-label="刪除此行程"
              >
                ×
              </button>
            </>
          )}
        </div>
      )}
      {showCompact ? (
        <div className="trip-item-card-compact">
          <div className="trip-item-card-compact-body">
            {item.departTime ? (
              <div className="trip-item-card-depart-wrap" aria-label="預計出發時間">
                {item.departTime}
              </div>
            ) : null}
            <button
              type="button"
              className="trip-item-card-maps-link"
              onClick={openMaps}
              aria-label="Google maps"
            >
              Google maps
            </button>
            {item.notes ? <p className="trip-item-card-notes">{item.notes}</p> : null}
          </div>
          <div className="trip-item-card-compact-actions">
            <button
              type="button"
              className="trip-item-card-edit-btn"
              onClick={() => setEditing(true)}
              aria-label="編輯"
            >
              編輯
            </button>
          </div>
        </div>
      ) : (
        <div className="trip-item-fields">
          <div className="field">
            <label>預計出發時間</label>
            <input
              type="time"
              value={item.departTime}
              onChange={(e) => onChange({ ...item, departTime: e.target.value })}
              aria-label="預計出發時間"
            />
          </div>
          <div className="field">
            <label>行程名稱</label>
            <input
              type="text"
              value={item.name}
              onChange={(e) => onChange({ ...item, name: e.target.value })}
              placeholder="手 key 或從景點池匯入"
              aria-label="行程名稱"
            />
            {spots != null && spots.length > 0 && onImportSpot != null && (
              <div className="trip-item-import-spot">
                <label htmlFor={`import-spot-${item.id}`} className="trip-item-import-label">
                  從景點匯入
                </label>
                <select
                  id={`import-spot-${item.id}`}
                  className="trip-item-import-select"
                  value=""
                  onChange={(e) => {
                    const id = e.target.value
                    e.target.value = ''
                    if (!id) return
                    const spot = spots.find((s) => s.id === id)
                    if (spot) onImportSpot(spot)
                  }}
                  aria-label="從景點匯入"
                >
                  <option value="">選擇景點…</option>
                  {spots.map((s) => (
                    <option key={s.id} value={s.id}>
                      {s.name}
                    </option>
                  ))}
                </select>
              </div>
            )}
          </div>
          <div className="field">
            <label>景點地址（Google Maps 連結）</label>
            <input
              type="text"
              value={item.address}
              onChange={(e) => onChange({ ...item, address: e.target.value })}
              placeholder="從景點池匯入或手 key"
              aria-label="景點地址"
            />
          </div>
          <div className="field">
            <label>備註</label>
            <input
              type="text"
              value={item.notes}
              onChange={(e) => onChange({ ...item, notes: e.target.value })}
              placeholder="備註"
              aria-label="備註"
            />
          </div>
          <div className="trip-item-actions">
            <button
              type="button"
              className="maps-btn"
              onClick={openMaps}
              aria-label="從 Google Maps 中開啟"
            >
              從 Google Maps 中開啟
            </button>
            {!isInModal && (
              <button
                type="button"
                className="trip-item-done-btn"
                onClick={() => setEditing(false)}
              >
                完成
              </button>
            )}
          </div>
        </div>
      )}
    </section>
  )
}
