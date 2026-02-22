import { describe, it, expect } from 'vitest'
import { render, screen, fireEvent } from '@testing-library/react'
import ItemsPage from './ItemsPage'

describe('ItemsPage Phase 1-2', () => {
  it('renders 必帶物品 and add button', () => {
    render(<ItemsPage />)
    expect(screen.getByText('必帶物品')).toBeDefined()
    expect(screen.getByRole('button', { name: '新增必帶物品' })).toBeDefined()
  })

  it('shows empty hint when no items', () => {
    render(<ItemsPage />)
    expect(screen.getByText(/尚無項目/)).toBeDefined()
  })

  it('adds a checklist card when + is clicked', () => {
    render(<ItemsPage />)
    fireEvent.click(screen.getByRole('button', { name: '新增必帶物品' }))
    expect(screen.getByPlaceholderText('名稱')).toBeDefined()
    expect(screen.getByPlaceholderText('備註')).toBeDefined()
  })
})
