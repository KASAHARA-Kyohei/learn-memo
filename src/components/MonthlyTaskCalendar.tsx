import type { DailyTask, MonthlyCalendarDay } from '../models/task'

type MonthlyTaskCalendarProps = {
  monthLabel: string
  onPrevMonth: () => void
  onNextMonth: () => void
  days: MonthlyCalendarDay[]
  selectedDateKey: string
  onSelectDate: (dateKey: string) => void
  selectedTasks: DailyTask[]
  formatDateLabel: (dateKey: string) => string
}

const dayHeaders = ['日', '月', '火', '水', '木', '金', '土']

export function MonthlyTaskCalendar({
  monthLabel,
  onPrevMonth,
  onNextMonth,
  days,
  selectedDateKey,
  onSelectDate,
  selectedTasks,
  formatDateLabel,
}: MonthlyTaskCalendarProps) {
  return (
    <section className="rounded-[26px] border border-white/10 bg-slate-900/70 p-6 shadow-[0_12px_30px_rgba(5,5,15,0.35)]">
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-white/10 pb-4">
        <div>
          <p className="text-xs uppercase tracking-[0.2em] text-white/60">Monthly Review</p>
          <h2 className="text-2xl font-semibold text-white">月間カレンダーで振り返り</h2>
          <p className="text-sm text-white/70">
            日別のタスク達成状況を一目で確認し、遡って内容をチェックできます。
          </p>
        </div>
        <div className="flex items-center gap-3 text-white">
          <button
            type="button"
            onClick={onPrevMonth}
            className="rounded-full border border-white/20 px-3 py-2 text-sm text-white/80 transition hover:border-cyan-200 hover:text-white"
          >
            ←
          </button>
          <strong className="text-lg">{monthLabel}</strong>
          <button
            type="button"
            onClick={onNextMonth}
            className="rounded-full border border-white/20 px-3 py-2 text-sm text-white/80 transition hover:border-cyan-200 hover:text-white"
          >
            →
          </button>
        </div>
      </div>
      <div className="mt-6 grid gap-6 lg:grid-cols-[minmax(0,1fr),320px]">
        <div className="space-y-2">
          <div className="grid grid-cols-7 text-center text-xs font-semibold uppercase tracking-[0.2em] text-white/60">
            {dayHeaders.map((day) => (
              <span key={day}>{day}</span>
            ))}
          </div>
          <div className="grid grid-cols-7 gap-2 text-sm">
            {days.map((day) => {
              const isSelected = selectedDateKey === day.dateKey
              const hasTasks = day.totalTasks > 0
              const ratio =
                day.totalTasks === 0 ? 0 : day.completedTasks / day.totalTasks
              const completedLabel =
                day.totalTasks === 0
                  ? '未設定'
                  : `${day.completedTasks}/${day.totalTasks}`

              return (
                <button
                  key={day.dateKey}
                  type="button"
                  onClick={() => onSelectDate(day.dateKey)}
                  className={`flex flex-col rounded-2xl border px-2 py-3 text-left transition ${
                    isSelected
                      ? 'border-cyan-300/70 bg-cyan-400/10 text-white'
                      : day.isCurrentMonth
                        ? 'border-white/15 bg-white/5 text-white'
                        : 'border-white/5 bg-transparent text-white/50'
                  } ${day.isFuture ? 'opacity-60' : ''}`}
                >
                  <span className="text-xs uppercase tracking-[0.2em] text-white/60">
                    {day.isCurrentMonth ? 'Day' : ' '}
                  </span>
                  <strong className="text-xl leading-none">{day.dayLabel}</strong>
                  <span className="mt-2 text-xs text-white/70">{completedLabel}</span>
                  <div className="mt-1 h-1.5 w-full rounded-full bg-white/10">
                    <div
                      className={`h-1.5 rounded-full ${
                        ratio === 1
                          ? 'bg-gradient-to-r from-emerald-400 to-amber-300'
                          : 'bg-gradient-to-r from-cyan-400 to-indigo-500'
                      }`}
                      style={{ width: `${Math.round(ratio * 100)}%` }}
                    />
                  </div>
                  {!hasTasks ? (
                    <span className="mt-2 text-[0.6rem] text-white/50">タスクなし</span>
                  ) : null}
                </button>
              )
            })}
          </div>
        </div>
        <div className="flex flex-col gap-4 rounded-2xl border border-white/10 bg-slate-950/40 p-5">
          <div>
            <p className="text-xs uppercase tracking-[0.2em] text-white/60">Selected Day</p>
            <h3 className="text-lg font-semibold text-white">
              {formatDateLabel(selectedDateKey)}
            </h3>
          </div>
          <div className="space-y-3">
            {selectedTasks.length === 0 ? (
              <p className="rounded-2xl border border-dashed border-white/20 px-3 py-8 text-center text-sm text-white/70">
                この日に紐づく学習タスクはありません。
              </p>
            ) : (
              selectedTasks.map((task) => (
                <article
                  key={task.id}
                  className={`rounded-2xl border px-3 py-2 text-sm text-white ${
                    task.completed
                      ? 'border-emerald-300/70 bg-emerald-400/10'
                      : 'border-white/15 bg-white/5'
                  }`}
                >
                  <p className="font-semibold">{task.title}</p>
                  {task.note ? (
                    <p className="text-xs text-white/60 text-clamp-2">{task.note}</p>
                  ) : null}
                  <p className="text-xs text-white/60">
                    状態: {task.completed ? '達成済み' : '未達成'}
                  </p>
                </article>
              ))
            )}
          </div>
        </div>
      </div>
    </section>
  )
}
