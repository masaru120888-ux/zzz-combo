# ZZZ COMBO ARCHIVE

ゼンレスゾーンゼロのキャラ別「理想コンボ」を素早く参照できる早見アプリ。
静的SPA(Vite + React + TypeScript)。ログイン不要・閲覧のみ。

## 開発

```bash
npm install
npm run dev        # 開発サーバー
npm run build      # 型チェック + 本番ビルド (dist/)
npm run validate   # キャラJSONのスキーマチェック
```

デプロイは Vercel(`vercel.json` でSPAリライト設定済み)。

## 画面

- `/` — キャラ一覧。属性・特性フィルタ付き
- `/chara/:id` — キャラ固有ページ。URL直接共有可

## データの追加方法

1キャラ = 1ファイル。`src/data/characters/<id>.json` を作成し、
`src/data/characters/index.ts` に import を1行追加する。

```jsonc
{
  "id": "miyabi",          // 英小文字。URLとファイル名に一致させる
  "name": "星見雅",
  "faction": "対ホロウ特別行動部第六課",
  "rarity": "S",           // "S" | "A"
  "attr": "霜烈",          // 炎/氷/電気/物理/エーテル/霜烈/玄墨
  "role": "異常",          // 強攻/撃破/異常/支援/防護/命破
  "color": "#a5f0ff",      // カードのテーマ色
  "combos": [
    {
      "group": "基本ループ",       // グループ見出し(自由文字列)
      "name": "コンボ名",
      "desc": "1〜2文の説明",
      "steps": [
        { "btn": "normal", "count": 3 },
        { "btn": "dodge" },
        { "btn": "ex", "hold": true, "note": "補足" }
      ],
      "source": "https://youtu.be/XXXX?t=123",  // 出典URL(必須)
      "sourceDate": "2026-07-20",
      "verified": false                          // 実機確認したら true
    }
  ]
}
```

`btn` の有効値と表示色は `src/data/buttons.ts` で一元管理。
属性色・UI色は `src/data/theme.ts`。

追加・編集したら `npm run validate` で source 未記入や不正な btn 値を検出できる。

## コンボデータの方針(最重要)

- **コンボはAIの推測で書かない。** 攻略Wiki(Game8 / GameWith / 神ゲー攻略 等)や
  YouTube攻略動画から人力で採取し、自分の言葉で要約して入力する
- 各コンボに `source`(URL)と `sourceDate`(採取日)を必ず記録する
- YouTube は `https://youtu.be/XXXX?t=123` 形式で該当秒数に直リンクする
- 実機確認できたら `verified: true` にする(未検証は「未検証」バッジ表示)
- コンボが無いキャラは「コンボ未登録」表示で正しい状態

※ 現在のサンプル2キャラ(星見雅・イヴリン)の陣営などのメタ情報も
仮入力なので、データ投入時にWikiで確認して修正すること。
