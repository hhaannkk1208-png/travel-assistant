import { useState } from 'react'
import type { Spot } from '../types/spot'
import './SpotCard.css'

type Props = {
  spot: Spot
  onEdit: (spot: Spot) => void
  onRemove?: () => void
  onAddToTrip?: (spot: Spot) => void
}

export default function SpotCard({ spot, onEdit, onRemove, onAddToTrip }: Props) {
  const [editing, setEditing] = useState(false)
  const [name, setName] = useState(spot.name)
  const [address, setAddress] = useState(spot.address)
  const [notes, setNotes] = useState(spot.notes)

  const openMaps = () => {
    const url = spot.address?.startsWith('http')
      ? spot.address
      : `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(spot.address)}`
    if (url) window.open(url, '_blank')
  }

  const saveEdit = () => {
    onEdit({ ...spot, name, address, notes })
    setEditing(false)
  }

  if (editing) {
    return (
      <section className="spot-card spot-card--editing" aria-label={`編輯景點：${spot.name}`}>
        <div className="spot-card-fields">
          <input
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="景點名稱"
            aria-label="景點名稱"
          />
          <input
            value={address}
            onChange={(e) => setAddress(e.target.value)}
            placeholder="景點地址"
            aria-label="景點地址"
          />
          <input
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            placeholder="備註"
            aria-label="備註"
          />
        </div>
        <div className="spot-card-actions">
          <button type="button" onClick={saveEdit}>Save</button>
          <button type="button" onClick={() => setEditing(false)}>取消</button>
        </div>
      </section>
    )
  }

  return (
    <section className="spot-card" aria-label={`景點：${spot.name}`}>
      <div className="spot-card-main">
        {onRemove && (
          <button
            type="button"
            className="spot-card-remove"
            aria-label="刪除"
            onClick={onRemove}
          >
            ×
          </button>
        )}
        <div className="spot-card-body">
          <button
            type="button"
            className="spot-card-maps"
            onClick={openMaps}
            aria-label="Google maps"
          >
            Google maps
          </button>
          <span className="spot-card-name">{spot.name || '未命名'}</span>
          {spot.notes && <p className="spot-card-notes">{spot.notes}</p>}
        </div>
      </div>
      <div className="spot-card-actions">
        {onAddToTrip && (
          <button
            type="button"
            className="spot-card-add-trip"
            onClick={() => onAddToTrip(spot)}
            aria-label="加入行程"
          >
            加入
          </button>
        )}
        <button
          type="button"
          className="spot-card-edit"
          onClick={() => setEditing(true)}
          aria-label="編輯"
        >
          編輯
        </button>
      </div>
    </section>
  )
}
