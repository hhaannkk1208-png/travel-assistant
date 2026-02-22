import { useState, useId } from 'react'
import './TransportCard.css'

export type TransportMode = 'drive' | 'walk'

export type TransportInfo = {
  mode: TransportMode
  durationMinutes: string
}

type Props = {
  value: TransportInfo
  onChange: (v: TransportInfo) => void
  fromAddress?: string
  toAddress?: string
  onFetchDuration?: (mode: TransportMode, from: string, to: string) => Promise<number | null>
}

export default function TransportCard({
  value,
  onChange,
  fromAddress = '',
  toAddress = '',
  onFetchDuration,
}: Props) {
  const durationId = useId()
  const [loading, setLoading] = useState(false)
  const canAutoFetch =
    onFetchDuration && fromAddress?.trim() && toAddress?.trim()

  const handleAutoFetch = async () => {
    if (!canAutoFetch || !onFetchDuration) return
    setLoading(true)
    try {
      const minutes = await onFetchDuration(value.mode, fromAddress.trim(), toAddress.trim())
      if (minutes != null) onChange({ ...value, durationMinutes: String(minutes) })
    } finally {
      setLoading(false)
    }
  }

  return (
    <section className="transport-card" aria-label="交通方式">
      <div className="transport-card-inner">
        <div className="field">
          <label>交通方式</label>
          <select
            value={value.mode}
            onChange={(e) =>
              onChange({ ...value, mode: e.target.value as TransportMode })
            }
            aria-label="交通方式"
          >
            <option value="drive">開車</option>
            <option value="walk">步行</option>
          </select>
        </div>
        <div className="field">
          <label htmlFor={durationId}>預估交通時間（分鐘）</label>
          <input
            id={durationId}
            type="text"
            inputMode="numeric"
            value={value.durationMinutes}
            onChange={(e) =>
              onChange({ ...value, durationMinutes: e.target.value })
            }
            placeholder="手 key 或自動"
            aria-label="預估交通時間"
          />
        </div>
        {canAutoFetch && (
          <button
            type="button"
            className="transport-auto-btn"
            onClick={handleAutoFetch}
            disabled={loading}
            aria-label="自動取得交通時間"
          >
            {loading ? '取得中…' : '自動取得'}
          </button>
        )}
      </div>
      <div className="transport-card-line" aria-hidden="true" />
    </section>
  )
}
