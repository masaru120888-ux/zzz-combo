# ZZZ COMBO ARCHIVE

ゼンレスゾーンゼロのキャラ別「理想コンボ」を素早く参照できる早見アプリ。
静的SPA(Vite + React + TypeScript)。ログイン不要・閲覧のみ。

## 開発

```bash
npm install
npm run dev        # 開発サーバー
npm run build      # 型チェック + 本番ビルド (dist/)
npm run validate   # キャラJSONのスキーマチェック
npm test           # vitest(回し方シミュレーターのエンジン・相性の計算)
```

デプロイは Vercel(`vercel.json` でSPAリライト設定済み)。

## 画面

- `/` — キャラ一覧(全59キャラ)。属性・特性フィルタ付き
- `/chara/:id` — キャラ固有ページ。URL直接共有可。コンセプトの核(しきい値)・理想ステータス・相性の良いキャラ・コンボ
- `/teams` — 保存した3人編成の一覧(この端末のlocalStorageに保存)
- `/teams/new` — 編成作成(選んだキャラと相性の良いキャラに「相性◎/◯」)。`/teams/:id` で編成詳細(編成の相性+立ち回りメモ+メンバーのコンボ)

## キャラ画像について

`public/chars/<id>.jpg` は攻略サイトのキャラページで**キャラ名が付いている画像**から作った顔の帯(392x180)。
GameWith の記事画像を切り抜いて使い、GameWith・Game8 のアイコンと同じキャラであることを並べて確認してある。
作り方・やり直し方は `scripts/scrape/README.md` の「顔アイコン」。
(以前の画像は公式サイトの動画から切り出して見た目で割り当てたもので、名前と合っていないキャラが多かったため作り直した)

## メタ情報の確認状態(重要)

属性・特性・レア度・陣営は Game8 のキャラページ(基本情報)と照合済み(2026-12-09)。
**確認が済んでいないキャラには `"metaVerified": false` と `note` を付けてあり、キャラページに⚠として表示される。**
ゲーム内図鑑やWikiと見比べて、正しければ `metaVerified: true` にして note を消す。
間違っていたら name / attr / role / faction / image を修正する。

残っている要確認:
- ピュロイスのレア度(Z級表記はリーク情報由来。Game8 のアイコンにランク表示が無い)
- 治安局の4人(青衣・朱鳶・セス・ジェーン)は「新エリー都治安局」表記。Game8 は「特務捜査班」
- 対ホロウ六課の4人は「対ホロウ特別行動部第六課」表記。Game8 は「対ホロウ第六課」
- ロビン・サンブリンガーの陣営は Game8 に記載が無いため公式サイトの表記(未知なる境域・ロスカリファ)

## データの追加方法

1キャラ = 1ファイル。`src/data/characters/<id>.json` を作成し、
`src/data/characters/index.ts` に import を1行追加する。

```jsonc
{
  "id": "miyabi",          // 英小文字。URLとファイル名に一致させる
  "name": "星見雅",
  "faction": "対ホロウ特別行動部第六課",
  "rarity": "S",           // "S" | "A" | "Z"
  "attr": "霜烈",          // 炎/氷/電気/物理/エーテル/霜烈/玄墨/風/凛刃/燎源
  "role": "異常",          // 強攻/撃破/異常/支援/防護/命破/鋭御
  "color": "#a5f0ff",      // カードのテーマ色
  "image": "/chars/miyabi.jpg",  // 省略可。無ければイニシャル表示
  "metaVerified": true,    // メタ情報確認済みか(falseなら note を書く)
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

## 編成機能について

- 3人選んで名前を付けて保存。編成詳細でメンバー3人のコンボを縦に並べて確認できる
- 「立ち回りメモ」はパーティ全体のローテーションを自分の言葉で書く欄
  (コンボ同様、AIに生成させず攻略情報や実プレイから自分でまとめる)
- 保存先はlocalStorageなので端末を変えると消える(サーバー保存はv2で検討)

## 理想ステータスと相性(未検証)

- データ: `src/data/builds/<id>.json`(全キャラ分)。GameWith・Game8 のキャラページから `scripts/scrape/` で採取して作る(手順は `scripts/scrape/README.md`)。全件 `verified: false`、出典URLと取得日つき
  - `core` … コンセプトを発動するステータス。出典が効果の発動・上限と結び付けて数値を書いているものは `level: "必須"`(赤で強調)、目安は `"目標"`
  - `build` … 音動機・ディスク・メイン/サブステータス、`targets` … 目標ステータス
  - `partners` … 攻略サイトの「相性の良いキャラ」、`rules` … 「[命破]にバフ」のような特性・属性への相性、`ability` … 追加能力の発動条件
- 計算: `src/lib/synergy.ts`。攻略サイトのおすすめ +3・バフ +2・相性 +1・追加能力の発動 +1・相性が悪い −3 を両方向で足す。AIの判断ではなく、出典の表と文を決まった規則で組み合わせるだけ
- 表示: キャラ詳細(`BuildPanel` / `SynergyPanel`)、編成作成の印、編成詳細(`TeamSynergyPanel`)

## 回し方シミュレーター(作成中)

編成からパーティ全体の回し方を組み上げる機能。仕様は `docs/rotation-sim/SPEC.md`。

- 部品データ: `src/data/rotation/<id>.json`(id はキャラと同じ)。未登録のキャラは特性から `_generic-*.json` の汎用部品で代用
- エンジン: `src/lib/rotation/`(`composeRotation` ほか。テストは `npm test`)
- 方針はコンボと同じ。AIが文章を生成するのではなく、出典つきの部品を決まった規則で組み立てるだけ。部品には `sources` と `sourceDate` を必ず付け、未検証は `verified: false`
