import type { DailyTask } from '../models/task'

type DailyTaskListProps = {
  tasks: DailyTask[]
  onToggle: (planId: string) => void
  allCompleted: boolean
  completedCount: number
  streakCount: number
  dateLabel: string
}

export function DailyTaskList({
  tasks,
  onToggle,
  allCompleted,
  completedCount,
  streakCount,
  dateLabel,
}: DailyTaskListProps) {
  const total = tasks.length
  const progress = total === 0 ? 0 : Math.round((completedCount / total) * 100)

  return (
    <section className="rounded-[26px] border border-white/10 bg-slate-900/70 p-6 shadow-[0_12px_30px_rgba(8,8,16,0.4)]">
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-white/10 pb-4">
        <div>
          <p className="text-xs uppercase tracking-[0.2em] text-white/60">Daily Checklist</p>
          <h2 className="text-2xl font-semibold text-white">今日のタスク</h2>
          <p className="text-sm text-white/60">{dateLabel}</p>
        </div>
        <div className="rounded-2xl border border-white/10 bg-slate-950/40 px-4 py-3 text-right">
          <p className="text-xs uppercase tracking-[0.2em] text-white/60">Streak</p>
          <p className="text-3xl font-bold text-amber-200">{streakCount}</p>
          <p className="text-xs text-white/60">連続達成日数</p>
        </div>
      </div>
      <div className="mt-6 space-y-4">
        <div className="flex items-center justify-between text-sm text-white/70">
          <span>
            {completedCount}/{total} 完了
          </span>
          <span>{progress}%</span>
        </div>
        <div className="h-2 w-full rounded-full bg-white/5">
          <div
            className={`h-2 rounded-full transition-all ${
              allCompleted
                ? 'bg-gradient-to-r from-emerald-400 via-lime-400 to-amber-300'
                : 'bg-gradient-to-r from-cyan-400 to-indigo-500'
            }`}
            style={{ width: `${progress}%` }}
          />
        </div>
        {allCompleted && total > 0 ? (
          <p className="rounded-2xl border border-emerald-400/40 bg-emerald-400/10 px-4 py-3 text-sm font-semibold text-emerald-100">
            すべて達成！明日も継続して連続記録を伸ばしましょう。
          </p>
        ) : null}
        {total === 0 ? (
          <p className="rounded-2xl border border-dashed border-white/15 px-4 py-10 text-center text-sm text-white/70">
            まだタスクがありません。左のフォームで学習ルールを作成すると、ここに毎日のチェックリストが並びます。
          </p>
        ) : (
          <ul className="space-y-3">
            {tasks.map((task) => (
              <li
                key={task.id}
                className={`flex flex-col gap-2 rounded-2xl border px-4 py-3 text-sm text-white transition ${
                  task.completed
                    ? 'border-emerald-300/80 bg-emerald-400/10 text-white'
                    : 'border-white/10 bg-slate-950/40'
                }`}
              >
                <label className="flex flex-1 items-center gap-3 text-base font-medium">
                  <input
                    type="checkbox"
                    checked={task.completed}
                    onChange={() => onToggle(task.planId)}
                    className="h-5 w-5 rounded-full border border-white/30 bg-transparent text-emerald-400 focus:ring-emerald-400"
                  />
                  <span className={task.completed ? 'line-through opacity-80' : ''}>
                    {task.title}
                  </span>
                </label>
                {task.note ? (
                  <p className="pl-8 text-xs text-white/60 text-clamp-2">{task.note}</p>
                ) : null}
              </li>
            ))}
          </ul>
        )}
      </div>
    </section>
  )
}
