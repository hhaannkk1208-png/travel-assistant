import { describe, it, expect } from 'vitest'
import { render, screen, fireEvent, within } from '@testing-library/react'
import TripPage from './TripPage'
import type { Spot } from '../types/spot'

describe('TripPage Phase 1', () => {
  beforeEach(() => {
    localStorage.removeItem('travel_assistant_trip_draft')
  })

  it('renders 行程、旅遊日期、旅遊地點、Day 1/2 目的地與 Save', () => {
    const { container } = render(<TripPage />)
    const tripPage = container.firstElementChild as HTMLElement
    expect(tripPage).toBeTruthy()
    const scoped = within(tripPage)
    expect(scoped.getAllByRole('heading', { name: '行程' }).length).toBeGreaterThanOrEqual(1)
    expect(scoped.getByLabelText('旅遊地點')).toBeDefined()
    expect(scoped.getByLabelText('Day 1 目的地')).toBeDefined()
    expect(scoped.getByLabelText('Day 2 目的地')).toBeDefined()
    expect(scoped.getByRole('button', { name: 'Save' })).toBeDefined()
  })

  it('can add more days with + button and Day 3 tab appears', () => {
    const { container } = render(<TripPage />)
    const tripPage = container.firstElementChild as HTMLElement
    const scoped = within(tripPage)
    const addBtn = scoped.getByRole('button', { name: '新增一天' })
    fireEvent.click(addBtn)
    expect(scoped.getByLabelText('Day 3 目的地')).toBeDefined()
    const day3Tab = scoped.getByRole('tab', { name: 'Day 3' })
    fireEvent.click(day3Tab)
    expect(day3Tab.getAttribute('aria-selected')).toBe('true')
  })

  it('shows Day 1 / Day 2 tabs and 回程航班 when Day 2 selected', () => {
    const { container } = render(<TripPage />)
    const tripPage = container.firstElementChild as HTMLElement
    const scoped = within(tripPage)
    expect(scoped.getByRole('tab', { name: 'Day 1' })).toBeDefined()
    expect(scoped.getByRole('tab', { name: 'Day 2' })).toBeDefined()
    expect(scoped.getByText('出發航班資訊')).toBeDefined()
    fireEvent.click(scoped.getByRole('tab', { name: 'Day 2' }))
    expect(scoped.getByText('回程航班資訊')).toBeDefined()
  })

  it('trip item card uses time-only input for 預計出發時間', () => {
    const { container } = render(<TripPage />)
    const tripPage = container.firstElementChild as HTMLElement
    const scoped = within(tripPage)
    fireEvent.click(scoped.getByRole('button', { name: '新增行程' }))
    const timeInput = scoped.getByLabelText('預計出發時間')
    expect((timeInput as HTMLInputElement).type).toBe('time')
    fireEvent.change(timeInput, { target: { value: '14:30' } })
    expect((timeInput as HTMLInputElement).value).toBe('14:30')
  })

  it('從景點匯入按鈕開啟彈窗，選擇景點加入行程', () => {
    const spots: Spot[] = [
      { id: 's1', category: '食', name: '咖啡廳', address: '台北市某路', notes: '好喝' },
    ]
    const { container } = render(<TripPage spots={spots} />)
    const tripPage = container.firstElementChild as HTMLElement
    const scoped = within(tripPage)
    const importBtn = scoped.getByRole('button', { name: '從景點匯入' })
    expect(importBtn).toBeDefined()
    fireEvent.click(importBtn)
    const addButtons = scoped.getAllByRole('button', { name: '加入行程' })
    expect(addButtons.length).toBeGreaterThanOrEqual(1)
    fireEvent.click(addButtons[0])
    expect(scoped.getByText('咖啡廳')).toBeDefined()
  })

  it('shows 從景點匯入 and importing spot fills name and address', () => {
    const spots: Spot[] = [
      { id: 's1', category: '食', name: '咖啡廳', address: '台北市某路', notes: '好喝' },
    ]
    const { container } = render(<TripPage spots={spots} />)
    const tripPage = container.firstElementChild as HTMLElement
    const scoped = within(tripPage)
    fireEvent.click(scoped.getByRole('button', { name: '新增行程' }))
    const cardNameInput = scoped.getAllByLabelText('行程名稱')[1]
    expect((cardNameInput as HTMLInputElement).value).toBe('')
    const cardImportSelect = scoped.getByRole('combobox', { name: '從景點匯入' })
    fireEvent.change(cardImportSelect, { target: { value: 's1' } })
    expect((cardNameInput as HTMLInputElement).value).toBe('咖啡廳')
    expect((scoped.getByLabelText('景點地址') as HTMLInputElement).value).toBe('台北市某路')
  })

  it('restores trip draft from localStorage on mount', () => {
    const draft = {
      payload: {
        name: '測試行程',
        dateFrom: '2025-03-01',
        dateTo: '2025-03-03',
        location: '大阪',
        days: [{ day: 1, value: 'Day1' }, { day: 2, value: 'Day2' }],
        outboundFlight: { flightNo: '', terminal: '', departTime: '', arriveTime: '' },
        returnFlight: { flightNo: '', terminal: '', departTime: '', arriveTime: '' },
        tripItemsByDay: [[], []],
        transportBetweenByDay: [[], []],
      },
      currentTripId: null as string | null,
    }
    localStorage.setItem('travel_assistant_trip_draft', JSON.stringify(draft))
    const { container } = render(<TripPage />)
    const tripPage = container.firstElementChild as HTMLElement
    const scoped = within(tripPage)
    expect((scoped.getByLabelText('行程名稱') as HTMLInputElement).value).toBe('測試行程')
    expect((scoped.getByLabelText('旅遊地點') as HTMLInputElement).value).toBe('大阪')
    expect((scoped.getByLabelText('Day 1 目的地') as HTMLInputElement).value).toBe('Day1')
    localStorage.removeItem('travel_assistant_trip_draft')
  })
})
