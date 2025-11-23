import { useEffect, useState } from 'react'
import { learningTemplates, defaultEntries } from './data'
import type {
  EnergyLevel,
  LearningEntry,
  WeeklySeriesPoint,
} from './types'
import { LearningLogPanel } from './components/LearningLogPanel'
import type { LearningLogFormData } from './components/LearningLogPanel'

const STORAGE_KEY = 'learning-memo.entries'
const dayNames = ['日', '月', '火', '水', '木', '金', '土']
const energyLabels: Record<EnergyLevel, string> = {
  deep: 'Deep Dive',
  flow: 'Flow Session',
  light: 'Light Note',
}
const CUSTOM_TEMPLATE_ID = 'custom'

const createInitialFormState = (): LearningLogFormData => ({
  title: '',
  detail: '',
  duration: 45,
  energy: 'deep',
})

const isToday = (value: string) => {
  const date = new Date(value)
  const now = new Date()
  return (
    date.getFullYear() === now.getFullYear() &&
    date.getMonth() === now.getMonth() &&
    date.getDate() === now.getDate()
  )
}

const formatLogTimestamp = (value: string) => {
  const date = new Date(value)
  return date.toLocaleString('ja-JP', {
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  })
}

const getWeeklySeries = (entries: LearningEntry[]): WeeklySeriesPoint[] => {
  const today = new Date()
  const todayMidnight = new Date(
    today.getFullYear(),
    today.getMonth(),
    today.getDate()
  )

  return Array.from({ length: 7 }, (_, index) => {
    const target = new Date(todayMidnight)
    target.setDate(todayMidnight.getDate() - (6 - index))

    const minutes = entries.reduce((sum, entry) => {
      const date = new Date(entry.createdAt)
      const isSameDay =
        date.getFullYear() === target.getFullYear() &&
        date.getMonth() === target.getMonth() &&
        date.getDate() === target.getDate()
      return isSameDay ? sum + entry.duration : sum
    }, 0)

    return {
      label: `${target.getMonth() + 1}/${target.getDate()}`,
      day: dayNames[target.getDay()],
      minutes,
      isToday:
        target.getFullYear() === todayMidnight.getFullYear() &&
        target.getMonth() === todayMidnight.getMonth() &&
        target.getDate() === todayMidnight.getDate(),
    }
  })
}

function App() {
  const [entries, setEntries] = useState<LearningEntry[]>([])
  const [initialized, setInitialized] = useState(false)
  const [formData, setFormData] = useState<LearningLogFormData>(
    createInitialFormState
  )
  const [selectedTemplateId, setSelectedTemplateId] = useState(
    CUSTOM_TEMPLATE_ID
  )

  useEffect(() => {
    if (typeof window === 'undefined') {
      setEntries(defaultEntries)
      setInitialized(true)
      return
    }
    

    const stored = window.localStorage.getItem(STORAGE_KEY)
    if (stored) {
      try {
        setEntries(JSON.parse(stored))
      } catch {
        setEntries(defaultEntries)
      }
    } else {
      setEntries(defaultEntries)
    }

    setInitialized(true)
  }, [])

  useEffect(() => {
    if (!initialized || typeof window === 'undefined') return
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(entries))
  }, [entries, initialized])

  const handleEntrySubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    const hasContent =
      formData.title.trim().length > 0 || formData.detail.trim().length > 0
    if (!hasContent) return

    const newEntry: LearningEntry = {
      id:
        typeof crypto !== 'undefined' && 'randomUUID' in crypto
          ? crypto.randomUUID()
          : String(Date.now()),
      title: formData.title.trim() || '無題メモ',
      detail:
        formData.detail.trim() || 'あとで振り返りを追記する予定のメモです。',
      duration: formData.duration,
      energy: formData.energy,
      createdAt: new Date().toISOString(),
    }

    setEntries((prev) => [newEntry, ...prev])
    setFormData(createInitialFormState())
    setSelectedTemplateId(CUSTOM_TEMPLATE_ID)
  }

  const handleDelete = (id: string) => {
    setEntries((prev) => prev.filter((entry) => entry.id !== id))
  }

  const handleFormChange = (value: Partial<LearningLogFormData>) => {
    if (selectedTemplateId !== CUSTOM_TEMPLATE_ID) {
      setSelectedTemplateId(CUSTOM_TEMPLATE_ID)
    }
    setFormData((prev) => ({ ...prev, ...value }))
  }

  const handleTemplateSelect = (templateId: string) => {
    if (templateId === CUSTOM_TEMPLATE_ID) {
      setSelectedTemplateId(CUSTOM_TEMPLATE_ID)
      setFormData(createInitialFormState())
      return
    }

    const template = learningTemplates.find(
      (item) => item.id === templateId
    )
    if (!template) return

    setSelectedTemplateId(templateId)
    setFormData({
      title: template.title,
      detail: template.detail,
      duration: template.duration,
      energy: template.energy,
    })
  }

  const todayMinutes = entries.reduce(
    (sum, entry) => (isToday(entry.createdAt) ? sum + entry.duration : sum),
    0
  )

  const orderedEntries = [...entries].sort(
    (a, b) =>
      new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
  )

  const isFormActive =
    formData.title.trim().length > 0 || formData.detail.trim().length > 0

  const weeklySeries = getWeeklySeries(entries)
  const weeklyTotal = weeklySeries.reduce((sum, day) => sum + day.minutes, 0)

  return (
    <div className="mx-auto max-w-[1100px] px-6 pb-16 pt-12 text-slate-100 sm:px-8">
      <main>
        <LearningLogPanel
          todayMinutes={todayMinutes}
          entries={entries}
          formData={formData}
          onFormChange={handleFormChange}
          templates={learningTemplates}
          selectedTemplateId={selectedTemplateId}
          templateCustomId={CUSTOM_TEMPLATE_ID}
          onTemplateSelect={handleTemplateSelect}
          onSubmit={handleEntrySubmit}
          onDelete={handleDelete}
          orderedEntries={orderedEntries}
          isFormActive={isFormActive}
          weeklySeries={weeklySeries}
          weeklyTotal={weeklyTotal}
          energyLabels={energyLabels}
          formatTimestamp={formatLogTimestamp}
        />
      </main>
    </div>
  )
}

export default App
