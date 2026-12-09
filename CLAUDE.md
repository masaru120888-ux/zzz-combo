# ZZZ COMBO ARCHIVE — Claude Code 向けメモ

ゼンレスゾーンゼロのキャラ別コンボ早見＋3人編成アプリ。Vite + React + TypeScript の静的SPA、Vercel にデプロイ。
利用者のまさは PS5 でプレイし、主にスマホで見る。UIと会話は日本語。

## コマンド

- `npm run dev` / `npm run build`（型チェック込み）/ `npm run validate`（キャラ・ビルドJSONのチェック）/ `npm test`（vitest。回し方エンジンと相性計算のテスト）

## 守ること

- **コンボと立ち回りはAIの推測で書かない。** 攻略Wiki・攻略動画から採取して要約し、`source`（URL）と `sourceDate` を必ず付ける。実機未確認は `verified: false`
- メタ情報（属性・特性・陣営・アイコン）が未確認のキャラは `metaVerified: false` と `note`
- ボタンの見た目は `src/data/buttons.ts`、色は `src/data/theme.ts` に一元化
- 編成は localStorage 保存（サーバー保存はしていない）
- 理想ステータス・相性のデータ（`src/data/builds/`）は `scripts/scrape/` で攻略サイトから作る。手で足すなら出典の文を要約して `sources` に URL、全件 `verified: false`。相性の計算は `src/lib/synergy.ts`
- 画面はスマホ幅（360〜400px）で崩れないことを確認する

## 進行中：回し方シミュレーター

編成からパーティ全体の回し方を自動で組み上げる機能を追加中。
仕様は `docs/rotation-sim/SPEC.md`、動く試作は `docs/rotation-sim/prototype.html`、試作データは `docs/rotation-sim/parts-data.json`。

- 済：進め方1（型・部品データ・エンジン＋テスト）。部品は `src/data/rotation/`、エンジンは `src/lib/rotation/`（DOMなしの純粋関数、表示用の構造化データを返す）
- 次：進め方2（編成詳細の「回し方」セクションと編成チェック）
- 特性の `Role`（強攻…）と回し方の役割 `RoleKey`（main/stun/support/sub）は別の型
