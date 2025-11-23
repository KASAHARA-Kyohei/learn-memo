import type { LearningEntry, LearningTemplate } from './types'

export const learningTemplates: LearningTemplate[] = [
  {
    id: 'daily-focus',
    name: '今日の集中タスク',
    description: '朝の45分で着手する最優先ブロック',
    title: '今日の最重要タスクを進める',
    detail:
      'ゴール：午前中に1つの成果物を前進させる。ブロッカー：不明点を2件洗い出し、午後の相談にまわす。',
    duration: 45,
    energy: 'deep',
  },
  {
    id: 'learning-sprint',
    name: '学習スプリント記録',
    description: '午後の60分ライトニングノート',
    title: '学習スプリントの成果を書き出す',
    detail:
      'トピック：今日アウトプットした内容を3行でまとめる。次の一歩：翌日の検証観点を書いておく。',
    duration: 60,
    energy: 'flow',
  },
  {
    id: 'weekend-review',
    name: '週末の振り返り',
    description: '週次レビューと改善アイデアを整理',
    title: '週末リフレクション',
    detail:
      '良かった点：3つ箇条書き。課題：来週改善したいポイントを2つ。アクション：すぐ試す具体策を1つ。',
    duration: 30,
    energy: 'light',
  },
]

export const defaultEntries: LearningEntry[] = [
  {
    id: 'seed-1',
    title: 'GraphQL 実装の検証',
    detail: 'スキーマを Codegen で同期し、Resolver のユースケース切り分けを整理。',
    duration: 45,
    energy: 'deep',
    createdAt: new Date('2024-12-11T07:30:00+09:00').toISOString(),
  },
  {
    id: 'seed-2',
    title: 'UI モーションの下書き',
    detail: 'Framer Motion のvariants設計をメモ。12fps プロトのフィードバックを追記。',
    duration: 30,
    energy: 'flow',
    createdAt: new Date('2024-12-11T12:15:00+09:00').toISOString(),
  },
  {
    id: 'seed-3',
    title: 'Zenn 記事の骨子調整',
    detail: '導入＋課題セクションを書き換え、CTAを2種類仮決めした。',
    duration: 20,
    energy: 'light',
    createdAt: new Date('2024-12-10T21:10:00+09:00').toISOString(),
  },
]
