import { useState } from 'react'
import type { Spot, SpotCategory } from '../types/spot'
import './SpotForm.css'

const CATEGORIES: SpotCategory[] = ['食', '衣', '住', '行']

type Props = {
  onSubmit: (spot: Omit<Spot, 'id'>) => void
  onCancel?: () => void
}

export default function SpotForm({ onSubmit, onCancel }: Props) {
  const [category, setCategory] = useState<SpotCategory>('食')
  const [name, setName] = useState('')
  const [address, setAddress] = useState('')
  const [notes, setNotes] = useState('')

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    onSubmit({ category, name, address, notes })
    setCategory('食')
    setName('')
    setAddress('')
    setNotes('')
  }

  return (
    <form className="spot-form" onSubmit={handleSubmit} aria-label="新增景點">
      <div className="field">
        <label>分類</label>
        <select
          value={category}
          onChange={(e) => setCategory(e.target.value as SpotCategory)}
          aria-label="分類"
        >
          {CATEGORIES.map((c) => (
            <option key={c} value={c}>{c}</option>
          ))}
        </select>
      </div>
      <div className="field">
        <label>景點名稱</label>
        <input
          type="text"
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="手 key"
          aria-label="景點名稱"
        />
      </div>
      <div className="field">
        <label>景點地址（Google maps 連結）</label>
        <input
          type="text"
          value={address}
          onChange={(e) => setAddress(e.target.value)}
          placeholder="Google maps 連結或地址"
          aria-label="景點地址"
        />
      </div>
      <div className="field">
        <label>備註</label>
        <input
          type="text"
          value={notes}
          onChange={(e) => setNotes(e.target.value)}
          placeholder="備註"
          aria-label="備註"
        />
      </div>
      <div className="spot-form-actions">
        <button type="submit">加入</button>
        {onCancel && (
          <button type="button" onClick={onCancel}>取消</button>
        )}
      </div>
    </form>
  )
}
