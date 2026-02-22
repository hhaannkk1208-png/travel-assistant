import { useState } from 'react'
import ChecklistCard from '../components/ChecklistCard'
import type { ChecklistItem } from '../types/checklist'
import './ItemsPage.css'

function newItem(): ChecklistItem {
  return {
    id: crypto.randomUUID?.() ?? `c-${Date.now()}`,
    name: '',
    notes: '',
    checked: false,
  }
}

export default function ItemsPage() {
  const [items, setItems] = useState<ChecklistItem[]>([])

  const addItem = () => {
    setItems((prev) => [...prev, newItem()])
  }

  const updateItem = (index: number, item: ChecklistItem) => {
    setItems((prev) =>
      prev.map((x, i) => (i === index ? item : x))
    )
  }

  const removeItem = (index: number) => {
    setItems((prev) => prev.filter((_, i) => i !== index))
  }

  return (
    <div className="items-page">
      <header className="items-header">
        <h2>必帶物品</h2>
      </header>

      <section className="items-add">
        <button
          type="button"
          className="add-item-btn"
          onClick={addItem}
          aria-label="新增必帶物品"
        >
          +
        </button>
      </section>

      <section className="items-list" aria-label="必帶物品清單">
        {items.length === 0 ? (
          <p className="items-empty">尚無項目，請點 + 新增必帶物品</p>
        ) : (
          items.map((item, i) => (
            <ChecklistCard
              key={item.id}
              item={item}
              onChange={(updated) => updateItem(i, updated)}
              onRemove={() => removeItem(i)}
            />
          ))
        )}
      </section>
    </div>
  )
}
