# 理想ステータス・相性データの採取

`src/data/builds/<id>.json` はここのスクリプトで GameWith・Game8 のキャラページから作る。
AIが書くのではなく、攻略サイトの表と文を抜き出して整形する。全件 `verified: false`。

```bash
W=/tmp/zzz-scrape            # 作業用(リポジトリの外)
python3 -I scripts/scrape/fetch.py $W            # urls.json のページを1秒間隔で取得
cd $W
python3 -I $OLDPWD/scripts/scrape/extract_gw.py gwc gw_raw.json
python3 -I $OLDPWD/scripts/scrape/extract_g8.py g8c g8_raw.json
python3 -I $OLDPWD/scripts/scrape/digest.py
python3 -I $OLDPWD/scripts/scrape/make_builds.py digest.json $OLDPWD/src/data/characters $OLDPWD/src/data/builds 2026-12-09
```

- 機械的に抜き出すもの：目標ステータス(GameWith)、音動機・ディスク・メイン/サブステ・「◯◯重視」(Game8)、相性の良いキャラ(両サイト)、追加能力の発動条件と効果(GameWith)
- `curated.py`：出典の文を要約した手書きの表
  - `CORE` コンセプトを発動するステータスのしきい値(「開幕HP 26,000」など)。`必須`＝出典が効果の発動・上限と結び付けて書いている数値
  - `RULES` 「命破キャラ全般と相性が良い」のような特性・属性への相性
  - `ALIAS` 攻略サイトの表記ゆれ → キャラid
- キャラを追加したら `urls.json` に URL を足して上を流す

## 顔アイコン(公式サイト)

`official_face.py` は公式サイトのキャラクター紹介(`https://zenless.hoyoverse.com/ja-jp/character?id=<ID>`)で
読み込まれる顔アイコン(227x70 の透過PNG)を、既存の `public/chars/*.jpg` と同じ 392x180・背景 #1e1e1e にする。
URLはブラウザでページを開いた時の通信から拾ったもの。新しいキャラを足す時は同じ手順で `FACES` に追加する。
