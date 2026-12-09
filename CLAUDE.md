# ZZZ COMBO ARCHIVE — Claude Code 向けメモ

ゼンレスゾーンゼロのキャラ別コンボ早見＋3人編成アプリ。Vite + React + TypeScript の静的SPA、Vercel にデプロイ。
利用者のまさは PS5 でプレイし、主にスマホで見る。UIと会話は日本語。

## コマンド

- `npm run dev` / `npm run build`（型チェック込み）/ `npm run validate`（キャラ・ビルド・回し方部品のJSONチェック。出典と手順文のトークンも見る）/ `npm test`（vitest。回し方エンジンと相性計算のテスト）

## 守ること

- **コンボと立ち回りはAIの推測で書かない。** 攻略Wiki・攻略動画から採取して要約し、`sources`（URL）と `sourceDate` を必ず付ける。実機未確認は `verified: false`
- メタ情報（属性・特性・陣営・アイコン）が未確認のキャラは `metaVerified: false` と `note`
- ボタンの見た目は `src/data/buttons.ts`、色は `src/data/theme.ts` に一元化
- 編成は localStorage 保存（サーバー保存はしていない）
- 理想ステータス・相性のデータ（`src/data/builds/`）は `scripts/scrape/` で攻略サイトから作る。手で足すなら出典の文を要約して `sources` に URL、全件 `verified: false`。相性の計算は `src/lib/synergy.ts`
- 画面はスマホ幅（360〜400px）で崩れないことを確認する

## 回し方・コンボ（場面ごとのデータに統合済み）

コンボと回し方は1つのデータ（`src/data/rotation/<id>.json`）。「戦闘が始まったら(opener) / ブレイクまで(field) / 差し込む(insert) / 控え(offfield) / ブレイクしたら(break) / こんな時は(react)」の場面ごとに `steps` と `combos` を書く。
キャラ詳細はそのキャラの場面ごと（`characterGuide`）、編成詳細は3人を組み合わせた回し方（`composeRotation`）で表示する。仕様は `docs/rotation-sim/SPEC.md`。

- 部品は `src/data/rotation/`、エンジンは `src/lib/rotation/`（DOMなしの純粋関数、表示用の構造化データを返す）、表示は `CharacterGuidePanel` / `TeamRotationPanel` / `RichText`
- 全59キャラの部品を登録済み（2026-12-09 採取、すべて `verified: false`）。新キャラは同じ手順で足し、`rotation/index.ts` に登録する（テスト「全キャラに専用の部品がある」で漏れが分かる）
- 部品は GameWith・Game8 の「使い方とコンボ」を要約する。GameWith のボタンはアイコン画像の alt（通常・回避・強化特殊…）、Game8 も alt（通常攻撃・特殊スキル（虹）…）から読む。コンボ名に出典サイトを書く
- 特性の `Role`（強攻…）と回し方の役割 `RoleKey`（main/stun/support/sub）は別の型
- 練習モード：`/teams/:id/practice`（`TeamPracticePage`）。`flattenSteps` で1手ずつ並べ、`practicePhases` で場面ごとに区切る。位置は `?step=N`
