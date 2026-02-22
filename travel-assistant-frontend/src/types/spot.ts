export type SpotCategory = '食' | '衣' | '住' | '行'

export type Spot = {
  id: string
  category: SpotCategory
  name: string
  address: string
  notes: string
}
