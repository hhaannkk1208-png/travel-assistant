import type { ChecklistItem } from '../types/checklist'
import './ChecklistCard.css'

type Props = {
  item: ChecklistItem
  onChange: (item: ChecklistItem) => void
  onRemove?: () => void
}

export default function ChecklistCard({ item, onChange, onRemove }: Props) {
  return (
    <section className="checklist-card" aria-label={`必帶物品：${item.name}`}>
      <div className="checklist-card-row">
        <input
          type="checkbox"
          checked={item.checked}
          onChange={(e) => onChange({ ...item, checked: e.target.checked })}
          aria-label={`勾選 ${item.name}`}
          className="checklist-checkbox"
        />
        <input
          type="text"
          value={item.name}
          onChange={(e) => onChange({ ...item, name: e.target.value })}
          placeholder="名稱"
          aria-label="物品名稱"
          className="checklist-name"
        />
        {onRemove && (
          <button
            type="button"
            className="checklist-remove"
            onClick={onRemove}
            aria-label="刪除"
          >
            ×
          </button>
        )}
      </div>
      <input
        type="text"
        value={item.notes}
        onChange={(e) => onChange({ ...item, notes: e.target.value })}
        placeholder="備註"
        aria-label="備註"
        className="checklist-notes"
      />
    </section>
  )
}
