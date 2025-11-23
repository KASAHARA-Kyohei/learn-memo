import type {
  EnergyLevel,
  LearningEntry,
  LearningTemplate,
  WeeklySeriesPoint,
} from '../types'

export type LearningLogFormData = {
  title: string
  detail: string
  duration: number
  energy: EnergyLevel
}

type LearningLogPanelProps = {
  todayMinutes: number
  entries: LearningEntry[]
  formData: LearningLogFormData
  onFormChange: (value: Partial<LearningLogFormData>) => void
  templates: LearningTemplate[]
  selectedTemplateId: string
  templateCustomId: string
  onTemplateSelect: (id: string) => void
  onSubmit: (event: React.FormEvent<HTMLFormElement>) => void
  onDelete: (id: string) => void
  orderedEntries: LearningEntry[]
  isFormActive: boolean
  weeklySeries: WeeklySeriesPoint[]
  weeklyTotal: number
  energyLabels: Record<EnergyLevel, string>
  formatTimestamp: (value: string) => string
}

export function LearningLogPanel({
  todayMinutes,
  entries,
  formData,
  onFormChange,
  templates,
  selectedTemplateId,
  templateCustomId,
  onTemplateSelect,
  onSubmit,
  onDelete,
  orderedEntries,
  isFormActive,
  weeklySeries,
  weeklyTotal,
  energyLabels,
  formatTimestamp,
}: LearningLogPanelProps) {
  const chartMax = Math.max(60, ...weeklySeries.map((day) => day.minutes))
  const templateOptions = [
    {
      id: templateCustomId,
      name: 'ブランク入力',
      description: 'ゼロから自由に記録を作成',
    },
    ...templates,
  ]

  return (
    <section className="rounded-[26px] border border-white/10 bg-slate-900/70 p-8 shadow-[0_20px_40px_rgba(5,5,15,0.35)]">
      <div className="flex flex-wrap items-end justify-between gap-6">
        <div>
          <p className="text-xs uppercase tracking-[0.2em] text-white/60">学習ログ</p>
          <h2 className="text-2xl font-semibold text-white">今日の進捗をリアルタイムで記録</h2>
        </div>
        <div className="flex flex-wrap gap-6 text-sm text-white/80">
          <div>
            <span className="block text-xs uppercase tracking-[0.2em] text-white/60">
              今日の学習
            </span>
            <strong className="text-2xl text-white">{todayMinutes} min</strong>
          </div>
          <div>
            <span className="block text-xs uppercase tracking-[0.2em] text-white/60">
              累計ログ
            </span>
            <strong className="text-2xl text-white">{entries.length}件</strong>
          </div>
        </div>
      </div>
      <div className="mt-6 grid gap-6 lg:grid-cols-[320px,minmax(0,1fr)]">
        <form
          className="flex flex-col gap-4 rounded-2xl border border-white/10 bg-slate-900/80 p-6"
          onSubmit={onSubmit}
        >
          <div className="rounded-2xl border border-white/10 bg-slate-950/30 p-4">
            <div className="mb-3 flex flex-wrap items-center justify-between gap-2 text-[0.7rem] uppercase tracking-[0.2em] text-white/60">
              <span>テンプレート</span>
              <span className="text-[0.65rem] normal-case tracking-normal text-white/50">
                クリックするとフォームに反映
              </span>
            </div>
            <div className="grid gap-3">
              {templateOptions.map((template) => {
                const isActive = selectedTemplateId === template.id
                return (
                  <button
                    key={template.id}
                    type="button"
                    className={`flex flex-col rounded-2xl border px-3 py-2 text-left text-sm transition ${
                      isActive
                        ? 'border-cyan-300/70 bg-cyan-400/10 text-white shadow-inner shadow-cyan-950/50'
                        : 'border-white/10 bg-white/5 text-white/80 hover:border-cyan-200/50 hover:text-white'
                    }`}
                    onClick={() => onTemplateSelect(template.id)}
                  >
                    <span className="text-sm font-semibold">{template.name}</span>
                    <span className="text-xs text-white/70">{template.description}</span>
                  </button>
                )
              })}
            </div>
          </div>
          <label className="flex flex-col gap-2 text-sm text-white/80">
            <span className="text-xs font-semibold uppercase tracking-[0.2em] text-white/60">
              タイトル
            </span>
            <input
              type="text"
              placeholder="例：React Server Actions を試す"
              value={formData.title}
              onChange={(event) => onFormChange({ title: event.target.value })}
              className="rounded-2xl border border-white/10 bg-white/5 px-3 py-2 text-sm text-white placeholder-white/40 focus:border-cyan-300 focus:outline-none"
            />
          </label>
          <label className="flex flex-col gap-2 text-sm text-white/80">
            <span className="text-xs font-semibold uppercase tracking-[0.2em] text-white/60">
              メモ
            </span>
            <textarea
              rows={4}
              placeholder="学んだこと・次に試したいことをメモ..."
              value={formData.detail}
              onChange={(event) => onFormChange({ detail: event.target.value })}
              className="min-h-[140px] rounded-2xl border border-white/10 bg-white/5 px-3 py-2 text-sm text-white placeholder-white/40 focus:border-cyan-300 focus:outline-none"
            />
          </label>
          <div className="grid gap-4 sm:grid-cols-2">
            <label className="flex flex-col gap-2 text-sm text-white/80">
              <span className="text-xs font-semibold uppercase tracking-[0.2em] text-white/60">
                集中モード
              </span>
              <select
                value={formData.energy}
                onChange={(event) =>
                  onFormChange({ energy: event.target.value as EnergyLevel })
                }
                className="rounded-2xl border border-white/10 bg-white/5 px-3 py-2 text-sm text-white focus:border-cyan-300 focus:outline-none"
              >
                <option value="deep">{energyLabels.deep}</option>
                <option value="flow">{energyLabels.flow}</option>
                <option value="light">{energyLabels.light}</option>
              </select>
            </label>
            <label className="flex flex-col gap-2 text-sm text-white/80">
              <span className="text-xs font-semibold uppercase tracking-[0.2em] text-white/60">
                学習時間 (分)
              </span>
              <input
                type="number"
                min={5}
                max={180}
                step={5}
                value={formData.duration}
                onChange={(event) =>
                  onFormChange({ duration: Number(event.target.value) })
                }
                className="rounded-2xl border border-white/10 bg-white/5 px-3 py-2 text-sm text-white focus:border-cyan-300 focus:outline-none"
              />
            </label>
          </div>
          <button
            className="rounded-full bg-gradient-to-r from-purple-500 via-fuchsia-500 to-cyan-300 px-5 py-2.5 text-sm font-semibold text-slate-900 shadow-lg shadow-purple-900/30 transition hover:-translate-y-0.5 disabled:cursor-not-allowed disabled:opacity-50 disabled:hover:translate-y-0"
            type="submit"
            disabled={!isFormActive}
          >
            学習ログを保存
          </button>
        </form>
        <div className="flex flex-col gap-4">
          {orderedEntries.length === 0 ? (
            <p className="rounded-2xl border border-dashed border-white/20 px-4 py-10 text-center text-sm text-white/70">
              まだ学習ログがありません。最初の1件を残してみましょう。
            </p>
          ) : (
            orderedEntries.map((entry) => (
              <article
                key={entry.id}
                className="grid gap-4 rounded-2xl border border-white/10 bg-slate-950/70 p-5 sm:grid-cols-[minmax(0,1fr),auto]"
              >
                <div>
                  <div className="mb-2 flex flex-wrap items-center justify-between gap-2 text-xs">
                    <span
                      className={`rounded-full px-3 py-1 text-[0.65rem] font-semibold uppercase tracking-[0.2em] text-white ${
                        entry.energy === 'deep'
                          ? 'bg-fuchsia-500/30 text-pink-100'
                          : entry.energy === 'flow'
                            ? 'bg-sky-500/20 text-sky-100'
                            : 'bg-rose-500/20 text-rose-100'
                      }`}
                    >
                      {energyLabels[entry.energy]}
                    </span>
                    <span className="text-white/60">{formatTimestamp(entry.createdAt)}</span>
                  </div>
                  <h3 className="text-lg font-semibold text-white">{entry.title}</h3>
                  <p className="mt-1 text-sm text-white/75">{entry.detail}</p>
                </div>
                <div className="flex flex-col items-end gap-2 text-sm text-white/80">
                  <span className="font-semibold text-indigo-100">{entry.duration} min</span>
                  <button
                    type="button"
                    className="text-xs text-white/60 underline underline-offset-2 transition hover:text-white"
                    onClick={() => onDelete(entry.id)}
                  >
                    削除
                  </button>
                </div>
              </article>
            ))
          )}
        </div>
      </div>
      <div className="mt-8 border-t border-white/10 pt-6">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="text-xs uppercase tracking-[0.2em] text-white/60">Weekly Focus</p>
            <h3 className="text-xl font-semibold text-white">直近7日間の学習可視化</h3>
          </div>
          <div>
            <span className="block text-xs uppercase tracking-[0.2em] text-white/60">合計</span>
            <strong className="text-2xl text-white">{weeklyTotal} min</strong>
          </div>
        </div>
        <div className="mt-6 grid gap-3 sm:grid-cols-7">
          {weeklySeries.map((day) => {
            const ratio = chartMax
              ? Math.max(day.minutes / chartMax, day.minutes === 0 ? 0.05 : 0.12)
              : 0
            return (
              <div
                key={`${day.label}-${day.day}`}
                className={`flex flex-col items-center gap-2 text-xs text-white/70 ${
                  day.isToday ? 'text-white' : ''
                }`}
              >
                <div className="flex h-48 w-full items-end rounded-2xl bg-white/5 p-1">
                  <div
                    className={`flex w-full items-end justify-center rounded-2xl bg-gradient-to-t from-purple-500 to-cyan-300 text-[0.65rem] text-slate-900 ${
                      day.isToday
                        ? 'from-pink-400 via-purple-500 to-cyan-300 shadow-[0_8px_22px_rgba(244,114,182,0.35)]'
                        : ''
                    }`}
                    style={{ height: `${ratio * 100}%` }}
                  >
                    <span className="mb-1 text-white font-semibold">{day.minutes}m</span>
                  </div>
                </div>
                <span className="flex flex-col items-center text-xs font-semibold">
                  {day.day}
                  <small className="text-[0.65rem] text-white/50">{day.label}</small>
                </span>
              </div>
            )
          })}
        </div>
      </div>
    </section>
  )
}
