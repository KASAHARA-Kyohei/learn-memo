import { useCallback, useEffect, useMemo, useState } from 'react'
import type {
  DailyTask,
  MonthlyCalendarDay,
  StudyPlan,
  StudyPlanInput,
  TaskCompletionMap,
} from '../models/task'
import { defaultStudyPlans } from '../models/task'

const PLAN_STORAGE_KEY = 'learning-memo.studyPlans'
const COMPLETION_STORAGE_KEY = 'learning-memo.dailyTaskCompletion'

export const formatDateKey = (source: Date) => {
  const year = source.getFullYear()
  const month = String(source.getMonth() + 1).padStart(2, '0')
  const day = String(source.getDate()).padStart(2, '0')
  return `${year}-${month}-${day}`
}

const getPlanStartKey = (plan: StudyPlan) => plan.createdAt.slice(0, 10)
const isPlanActiveOn = (plan: StudyPlan, dateKey: string) =>
  getPlanStartKey(plan) <= dateKey

export const useDailyTasks = () => {
  const [plans, setPlans] = useState<StudyPlan[]>([])
  const [completionMap, setCompletionMap] = useState<TaskCompletionMap>({})
  const [initialized, setInitialized] = useState(false)
  const todayKey = formatDateKey(new Date())

  useEffect(() => {
    if (typeof window === 'undefined') {
      setPlans(defaultStudyPlans)
      setCompletionMap({})
      setInitialized(true)
      return
    }

    const storedPlans = window.localStorage.getItem(PLAN_STORAGE_KEY)
    const storedCompletion = window.localStorage.getItem(COMPLETION_STORAGE_KEY)

    try {
      setPlans(
        storedPlans ? (JSON.parse(storedPlans) as StudyPlan[]) : defaultStudyPlans
      )
    } catch {
      setPlans(defaultStudyPlans)
    }

    try {
      setCompletionMap(
        storedCompletion ? (JSON.parse(storedCompletion) as TaskCompletionMap) : {}
      )
    } catch {
      setCompletionMap({})
    }

    setInitialized(true)
  }, [])

  useEffect(() => {
    if (!initialized || typeof window === 'undefined') return
    window.localStorage.setItem(PLAN_STORAGE_KEY, JSON.stringify(plans))
  }, [plans, initialized])

  useEffect(() => {
    if (!initialized || typeof window === 'undefined') return
    window.localStorage.setItem(
      COMPLETION_STORAGE_KEY,
      JSON.stringify(completionMap)
    )
  }, [completionMap, initialized])

  const addPlan = (input: StudyPlanInput) => {
    if (!input.title.trim()) return
    const newPlan: StudyPlan = {
      id:
        typeof crypto !== 'undefined' && 'randomUUID' in crypto
          ? crypto.randomUUID()
          : String(Date.now()),
      title: input.title.trim(),
      amount: input.amount,
      unit: input.unit.trim() || '分',
      note: input.note.trim(),
      createdAt: new Date().toISOString(),
    }
    setPlans((prev) => [newPlan, ...prev])
  }

  const deletePlan = (planId: string) => {
    setPlans((prev) => prev.filter((plan) => plan.id !== planId))
    setCompletionMap((prev) => {
      const nextEntries: TaskCompletionMap = {}
      Object.entries(prev).forEach(([dateKey, result]) => {
        const { [planId]: _removed, ...rest } = result
        if (Object.keys(rest).length > 0) {
          nextEntries[dateKey] = rest
        }
      })
      return nextEntries
    })
  }

  const toggleTask = (planId: string, targetDateKey = todayKey) => {
    setCompletionMap((prev) => {
      const dayResult = prev[targetDateKey] ?? {}
      return {
        ...prev,
        [targetDateKey]: {
          ...dayResult,
          [planId]: !dayResult[planId],
        },
      }
    })
  }

  const buildTasksForDate = useCallback(
    (dateKey: string): DailyTask[] => {
      return plans
        .filter((plan) => isPlanActiveOn(plan, dateKey))
        .map((plan) => {
          const taskTitle = `${plan.amount}${plan.unit} ${plan.title}`
          const completed = Boolean(completionMap[dateKey]?.[plan.id])
          return {
            id: `${plan.id}-${dateKey}`,
            planId: plan.id,
            date: dateKey,
            title: taskTitle,
            completed,
            note: plan.note,
          }
        })
    },
    [plans, completionMap]
  )

  const tasks: DailyTask[] = useMemo(
    () => buildTasksForDate(todayKey),
    [buildTasksForDate, todayKey]
  )

  const getTasksForDate = useCallback(
    (dateKey: string) => buildTasksForDate(dateKey),
    [buildTasksForDate]
  )

  const earliestPlanKey = useMemo(() => {
    if (!plans.length) return ''
    return plans
      .map((plan) => getPlanStartKey(plan))
      .sort((a, b) => (a < b ? -1 : 1))[0]
  }, [plans])

  const streakCount = useMemo(() => {
    if (!plans.length) return 0
    const today = new Date()
    let streak = 0
    for (let offset = 0; offset < 365; offset += 1) {
      const cursor = new Date(today)
      cursor.setDate(today.getDate() - offset)
      const key = formatDateKey(cursor)
      if (earliestPlanKey && key < earliestPlanKey) break
      const activePlans = plans.filter(
        (plan) => getPlanStartKey(plan) <= key
      )
      if (!activePlans.length) continue

      const completions = completionMap[key] ?? {}
      const isAllDone = activePlans.every((plan) => completions[plan.id])
      if (isAllDone) {
        streak += 1
      } else {
        break
      }
    }
    return streak
  }, [plans, completionMap, earliestPlanKey])

  const allTasksCompleted =
    tasks.length > 0 && tasks.every((task) => task.completed)
  const completedCount = tasks.filter((task) => task.completed).length

  const getMonthlyCalendar = useCallback(
    (year: number, monthIndex: number): MonthlyCalendarDay[] => {
      const firstDay = new Date(year, monthIndex, 1)
      const calendarStart = new Date(firstDay)
      const startOffset = calendarStart.getDay()
      calendarStart.setDate(calendarStart.getDate() - startOffset)
      const todayKeyRef = formatDateKey(new Date())

      return Array.from({ length: 42 }, (_, index) => {
        const date = new Date(calendarStart)
        date.setDate(calendarStart.getDate() + index)
        const dateKey = formatDateKey(date)
        const dayTasks = buildTasksForDate(dateKey)
        const completed = dayTasks.filter((task) => task.completed).length

        return {
          dateKey,
          dayLabel: date.getDate(),
          isCurrentMonth: date.getMonth() === monthIndex,
          totalTasks: dayTasks.length,
          completedTasks: completed,
          isFuture: dateKey > todayKeyRef,
        }
      })
    },
    [buildTasksForDate]
  )

  return {
    plans,
    tasks,
    addPlan,
    deletePlan,
    toggleTask,
    todayKey,
    streakCount,
    allTasksCompleted,
    completedCount,
    getMonthlyCalendar,
    getTasksForDate,
  }
}
