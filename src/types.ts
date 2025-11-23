export type LearningTemplate = {
  id: string
  name: string
  description: string
  title: string
  detail: string
  duration: number
  energy: EnergyLevel
}

export type EnergyLevel = 'deep' | 'flow' | 'light'

export type LearningEntry = {
  id: string
  title: string
  detail: string
  duration: number
  energy: EnergyLevel
  createdAt: string
}

export type WeeklySeriesPoint = {
  label: string
  day: string
  minutes: number
  isToday: boolean
}
