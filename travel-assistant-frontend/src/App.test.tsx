import { describe, it, expect } from 'vitest'
import { render, screen, fireEvent } from '@testing-library/react'
import App from './App'

describe('App', () => {
  it('renders 旅遊助手 and nav tabs', () => {
    render(<App />)
    expect(screen.getByText('旅遊助手')).toBeDefined()
    expect(screen.getByRole('button', { name: '行程' })).toBeDefined()
    expect(screen.getByRole('button', { name: '景點' })).toBeDefined()
    expect(screen.getByRole('button', { name: '必帶物品' })).toBeDefined()
  })

  it('keeps trip form data when switching to 景點 and back to 行程', () => {
    render(<App />)
    const locationInput = screen.getByLabelText('旅遊地點')
    fireEvent.change(locationInput, { target: { value: '東京' } })
    expect((locationInput as HTMLInputElement).value).toBe('東京')
    fireEvent.click(screen.getByRole('button', { name: '景點' }))
    expect(screen.getByRole('button', { name: '景點' })).toBeDefined()
    fireEvent.click(screen.getByRole('button', { name: '行程' }))
    const locationAfter = screen.getByLabelText('旅遊地點')
    expect((locationAfter as HTMLInputElement).value).toBe('東京')
  })
})
