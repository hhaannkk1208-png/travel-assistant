import { useState } from 'react'
import SpotForm from '../components/SpotForm'
import SpotCard from '../components/SpotCard'
import type { Spot, SpotCategory } from '../types/spot'
import './SpotsPage.css'

const CATEGORIES: SpotCategory[] = ['食', '衣', '住', '行']

type Props = {
  spots: Spot[]
  onAddSpot: (raw: Omit<Spot, 'id'>) => void
  onUpdateSpot: (updated: Spot) => void
  onRemoveSpot: (id: string) => void
  onAddToTrip?: (spot: Spot) => void
}

export default function SpotsPage({
  spots,
  onAddSpot,
  onUpdateSpot,
  onRemoveSpot,
  onAddToTrip,
}: Props) {
  const [selectedCategory, setSelectedCategory] = useState<SpotCategory | null>(null)
  const [showForm, setShowForm] = useState(false)

  const addSpot = (raw: Omit<Spot, 'id'>) => {
    onAddSpot(raw)
    setShowForm(false)
  }

  const filteredSpots =
    selectedCategory == null
      ? spots
      : spots.filter((s) => s.category === selectedCategory)

  return (
    <div className="spots-page">
      <header className="spots-header">
        <h2>景點</h2>
      </header>

      <section className="spots-categories" aria-label="分類篩選">
        <h3>分類</h3>
        <div className="category-tabs" role="tablist">
          {CATEGORIES.map((c) => (
            <button
              key={c}
              type="button"
              role="tab"
              aria-selected={selectedCategory === c}
              className={selectedCategory === c ? 'category-tab active' : 'category-tab'}
              onClick={() => setSelectedCategory(selectedCategory === c ? null : c)}
            >
              {c}
            </button>
          ))}
        </div>
        <p className="category-hint">
          {selectedCategory == null
            ? '點擊分類顯示該區的景點卡片'
            : `顯示「${selectedCategory}」的景點`}
        </p>
      </section>

      <section className="spots-add">
        <button
          type="button"
          className="add-spot-btn"
          onClick={() => setShowForm((v) => !v)}
          aria-expanded={showForm}
          aria-label="新增景點"
        >
          新增景點
        </button>
        {showForm && (
          <SpotForm
            onSubmit={addSpot}
            onCancel={() => setShowForm(false)}
          />
        )}
      </section>

      <section className="spots-list">
        <h3>景點卡片</h3>
        {filteredSpots.length === 0 ? (
          <p className="spots-empty">
            {selectedCategory == null
              ? '尚無景點，請點「新增景點」'
              : `此分類尚無景點`}
          </p>
        ) : (
          filteredSpots.map((spot) => (
            <SpotCard
              key={spot.id}
              spot={spot}
              onEdit={onUpdateSpot}
              onRemove={() => onRemoveSpot(spot.id)}
              onAddToTrip={onAddToTrip}
            />
          ))
        )}
      </section>
    </div>
  )
}
