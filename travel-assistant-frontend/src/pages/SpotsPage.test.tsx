import { describe, it, expect } from 'vitest'
import { render, screen, fireEvent } from '@testing-library/react'
import SpotsPage from './SpotsPage'

const noop = () => {}

describe('SpotsPage Phase 1-3', () => {
  const defaultProps = {
    spots: [],
    onAddSpot: noop,
    onUpdateSpot: noop,
    onRemoveSpot: noop,
  }

  it('renders 景點、分類、新增景點', () => {
    render(<SpotsPage {...defaultProps} />)
    expect(screen.getByText('景點')).toBeDefined()
    expect(screen.getByText('分類')).toBeDefined()
    expect(screen.getByRole('button', { name: '新增景點' })).toBeDefined()
  })

  it('shows category tabs 食衣住行', () => {
    render(<SpotsPage {...defaultProps} />)
    expect(screen.getByRole('tab', { name: '食' })).toBeDefined()
    expect(screen.getByRole('tab', { name: '衣' })).toBeDefined()
    expect(screen.getByRole('tab', { name: '住' })).toBeDefined()
    expect(screen.getByRole('tab', { name: '行' })).toBeDefined()
  })

  it('shows SpotForm when 新增景點 is clicked', () => {
    render(<SpotsPage {...defaultProps} />)
    fireEvent.click(screen.getByRole('button', { name: '新增景點' }))
    expect(screen.getByLabelText('分類')).toBeDefined()
    expect(screen.getByLabelText('景點名稱')).toBeDefined()
  })
})
