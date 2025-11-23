import { useMemo, useState } from 'react'
import type { StudyPlan, StudyPlanInput } from '../models/task'

type CreatePlanProps = {
  plans: StudyPlan[]
  onCreate: (input: StudyPlanInput) => void
  onDelete: (id: string) => void
}

const initialFormState: StudyPlanInput = {
  title: '',
  amount: 10,
  unit: '分',
  note: '',
}

export function CreatePlan({ plans, onCreate, onDelete }: CreatePlanProps) {
  const [form, setForm] = useState(initialFormState)

  const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    if (!form.title.trim()) return
    onCreate({
      ...form,
      amount: Math.max(1, form.amount),
      unit: form.unit.trim() || '分',
    })
    setForm((prev) => ({ ...initialFormState, unit: prev.unit }))
  }

  const planCount = plans.length
  const helperText = useMemo(() => {
    if (planCount === 0) return '毎日取り組みたいルールを登録しましょう。'
    if (planCount === 1) return 'ルールは複数設定できます。目的別に作成してみましょう。'
    return '優先度が下がったルールは削除できます。'
  }, [planCount])

  return (
    <section className="rounded-[26px] border border-white/10 bg-slate-900/70 p-6 shadow-[0_12px_30px_rgba(8,8,16,0.4)]">
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-white/10 pb-4">
        <div>
          <p className="text-xs uppercase tracking-[0.2em] text-white/60">Learning Plan</p>
          <h2 className="text-2xl font-semibold text-white">学習プランを自動化</h2>
        </div>
        <p className="text-sm text-white/70">{helperText}</p>
      </div>
      <form className="mt-6 grid gap-4 lg:grid-cols-[320px,minmax(0,1fr)]" onSubmit={handleSubmit}>
        <div className="flex flex-col gap-4 rounded-2xl border border-white/10 bg-slate-950/40 p-5">
          <label className="flex flex-col gap-2 text-sm text-white/80">
            <span className="text-xs font-semibold uppercase tracking-[0.2em] text-white/60">
              ルール名
            </span>
            <input
              type="text"
              value={form.title}
              onChange={(event) => setForm((prev) => ({ ...prev, title: event.target.value }))}
              placeholder="例：10分英語シャドーイング"
              className="rounded-2xl border border-white/10 bg-white/5 px-3 py-2 text-sm text-white placeholder-white/40 focus:border-cyan-300 focus:outline-none"
            />
          </label>
          <div className="grid gap-4 sm:grid-cols-2">
            <label className="flex flex-col gap-2 text-sm text-white/80">
              <span className="text-xs font-semibold uppercase tracking-[0.2em] text-white/60">
                1日の目標量
              </span>
              <input
                type="number"
                min={1}
                max={180}
                value={form.amount}
                onChange={(event) =>
                  setForm((prev) => ({ ...prev, amount: Number(event.target.value) }))
                }
                className="rounded-2xl border border-white/10 bg-white/5 px-3 py-2 text-sm text-white focus:border-cyan-300 focus:outline-none"
              />
            </label>
            <label className="flex flex-col gap-2 text-sm text-white/80">
              <span className="text-xs font-semibold uppercase tracking-[0.2em] text-white/60">
                単位
              </span>
              <input
                type="text"
                value={form.unit}
                onChange={(event) =>
                  setForm((prev) => ({ ...prev, unit: event.target.value }))
                }
                placeholder="分 / 問 / ページ など"
                className="rounded-2xl border border-white/10 bg-white/5 px-3 py-2 text-sm text-white placeholder-white/40 focus:border-cyan-300 focus:outline-none"
              />
            </label>
          </div>
          <label className="flex flex-col gap-2 text-sm text-white/80">
            <span className="text-xs font-semibold uppercase tracking-[0.2em] text-white/60">
              補足メモ
            </span>
            <textarea
              rows={3}
              value={form.note}
              onChange={(event) => setForm((prev) => ({ ...prev, note: event.target.value }))}
              placeholder="どの教材で進めるか、完了の定義など"
              className="rounded-2xl border border-white/10 bg-white/5 px-3 py-2 text-sm text-white placeholder-white/40 focus:border-cyan-300 focus:outline-none"
            />
          </label>
          <button
            type="submit"
            className="rounded-full bg-gradient-to-r from-cyan-400 via-sky-500 to-indigo-500 px-5 py-2 text-sm font-semibold text-slate-900 shadow-lg shadow-cyan-900/40 transition hover:-translate-y-0.5 disabled:cursor-not-allowed disabled:opacity-50 disabled:hover:translate-y-0"
            disabled={!form.title.trim()}
          >
            プランを追加
          </button>
        </div>
        <div className="flex flex-col gap-3">
          {plans.length === 0 ? (
            <p className="rounded-2xl border border-dashed border-white/15 px-4 py-10 text-center text-sm text-white/70">
              まだルールがありません。まず1つ登録して、毎日のタスクを自動生成しましょう。
            </p>
          ) : (
            plans.map((plan) => (
              <article
                key={plan.id}
                className="flex flex-col gap-2 rounded-2xl border border-white/10 bg-slate-950/50 p-5 text-white"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <p className="text-xs uppercase tracking-[0.2em] text-white/60">ルール</p>
                    <h3 className="text-lg font-semibold">{plan.title}</h3>
                  </div>
                  <button
                    type="button"
                    onClick={() => onDelete(plan.id)}
                    className="text-xs text-white/60 underline underline-offset-2 transition hover:text-white"
                  >
                    削除
                  </button>
                </div>
                <p className="text-sm text-white/80">
                  <span className="font-semibold text-cyan-200">
                    {plan.amount}
                    {plan.unit}
                  </span>
                  /日
                </p>
                {plan.note ? (
                  <p className="text-sm text-white/75 text-clamp-2">{plan.note}</p>
                ) : (
                  <p className="text-xs text-white/40">補足メモは空です。</p>
                )}
                <p className="text-xs text-white/50">
                  追加日: {plan.createdAt.slice(0, 10)}
                </p>
              </article>
            ))
          )}
        </div>
      </form>
    </section>
  )
}
