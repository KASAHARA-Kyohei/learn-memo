# Repository Guidelines

## プロジェクト構成とモジュール整理
この リポジトリ は React + TypeScript + Vite で 構築された 単一ページ アプリ です。 主な 実装は `src/App.tsx` と `src/components/*.tsx` に 分かれ、 コンポーネントは PascalCase で 管理します。 定数は `src/data.ts`、 共有型は `src/types.ts`、 ベーススタイル と Tailwind レイヤー は `src/index.css` に 置きます。 静的アセット は `src/assets` と `public/`、 ビルド成果物 は `dist/`、 ツール設定は ルート直下の `vite.config.ts` や `tailwind.config.js` で 追跡します。

## ビルド・テスト・開発コマンド
- `npm run dev`: Vite 開発サーバー を 起動し、 http://localhost:5173 で HMR を 有効化します。
- `npm run build`: `tsc -b` と `vite build` を 連続実行し、 型検証後に 最適化済み バンドル を 作成します。
- `npm run preview`: `dist/` を 用いた 本番想定 サーバー を 起動して、 デプロイ前の 動作確認 に 使います。
- `npm run lint`: `eslint.config.js` の ルールで `src/**/*.{ts,tsx}` を チェックし、 React Hooks と Refresh プラグインの 警告を 早期に 検出します。

## コーディングスタイルと命名規則
TypeScript モジュール は ES Modules 前提で 2 スペース インデント と シングルクォート を 保ちます。 React コンポーネント と Hooks は それぞれ `PascalCase` と `useCamelCase` を 徹底し、 プロップスや ステート には 明示的 型 を 付けてください。 データ構造は `types.ts` に 定義してから `data.ts` や 各コンポーネントで Import し、 Tailwind クラス を 基本に 複雑な レイアウトのみ `index.css` に ヘルパー を 追加します。

## テストガイドライン
現状 公開 テストコマンド は 未整備 ですが、 追加時は Vitest + React Testing Library を 想定し、 `src/__tests__` または コンポーネント直下に `*.test.tsx` を 置いてください。 新機能 では ローカルストレージ 連携 や 入力検証 を 再現した シナリオテスト を 添付し、 テスト実行 スクリプト を 追加した 際は README と 本ガイド を 同期します。

## コミットとプルリクエスト
Git 履歴 は まだ 少ない ため、 今後は `type(scope): summary` 形式の Conventional Commits を 推奨します (例: `feat(log): add weekly summary chart`)。 1 コミット 1 変更原則 を 守り、 大規模差分 は 下位コミット に 分割してください。 PR では 目的、 UI 変更の スクリーンショット、 動作確認手順、 関連 Issue (`close #ID`) を 冒頭に まとめ、 レビュー コメント へは 日本語で 迅速に 対応します。

## セキュリティと設定メモ
Vite の 環境変数 は `.env.local` に `VITE_` 接頭辞 で 定義し、 シークレット を `src/` に 埋め込まないでください。 ローカルストレージ `learning-memo.entries` を リセット する 際は ブラウザ DevTools で 削除し、 デバッグ時 に 個人情報 を 入力しない よう 注意します。 Tailwind や ESLint を 更新した 場合は `npm install` で `node_modules` を 再生成し、 `package-lock.json` の 差分 と 共に PR を 提出します。
