import { describe, it, expect } from 'vitest'
import { render, screen } from '@testing-library/react'
import TransportCard from './TransportCard'

describe('TransportCard Phase 5', () => {
  it('renders 交通方式與預估交通時間', () => {
    render(
      <TransportCard
        value={{ mode: 'drive', durationMinutes: '' }}
        onChange={() => {}}
      />
    )
    expect(screen.getAllByLabelText('交通方式').length).toBeGreaterThanOrEqual(1)
    expect(screen.getAllByLabelText('預估交通時間（分鐘）').length).toBeGreaterThanOrEqual(1)
  })

  it('shows 自動取得 button when fromAddress and toAddress and onFetchDuration provided', () => {
    render(
      <TransportCard
        value={{ mode: 'drive', durationMinutes: '' }}
        onChange={() => {}}
        fromAddress="台北"
        toAddress="高雄"
        onFetchDuration={async () => null}
      />
    )
    expect(screen.getByRole('button', { name: '自動取得交通時間' })).toBeDefined()
  })
})
