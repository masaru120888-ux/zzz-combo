# 理想ステータス・相性データの採取

`src/data/builds/<id>.json` はここのスクリプトで GameWith・Game8 のキャラページから作る。
AIが書くのではなく、攻略サイトの表と文を抜き出して整形する。全件 `verified: false`。

```bash
W=/tmp/zzz-scrape            # 作業用(リポジトリの外)
python3 -I scripts/scrape/fetch.py $W            # urls.json のページを1秒間隔で取得
cd $W
python3 -I $OLDPWD/scripts/scrape/extract_gw.py gwc gw_raw.json
python3 -I $OLDPWD/scripts/scrape/extract_g8.py g8c g8_raw.json
python3 -I $OLDPWD/scripts/scrape/extract_g8_targets.py g8c g8_targets.json
python3 -I $OLDPWD/scripts/scrape/digest.py
python3 -I $OLDPWD/scripts/scrape/make_builds.py digest.json $OLDPWD/src/data/characters $OLDPWD/src/data/builds 2026-12-09 g8_targets.json
```

- 機械的に抜き出すもの：目標ステータス(GameWith)、段階別の目標ステータス表(Game8「◯◯の会心率目標」。初心者/モチーフあり/モチーフなし/凸ごとの値。赤字の列を `pick` に)、音動機・ディスク・メイン/サブステ・「◯◯重視」(Game8)、相性の良いキャラ(両サイト)、追加能力の発動条件と効果(GameWith)
- `curated.py`：出典の文を要約した手書きの表
  - `CORE` コンセプトを発動するステータスのしきい値(「開幕HP 26,000」など)。`必須`＝出典が効果の発動・上限と結び付けて書いている数値
  - `RULES` 「命破キャラ全般と相性が良い」のような特性・属性への相性
  - `ALIAS` 攻略サイトの表記ゆれ → キャラid
- キャラを追加したら `urls.json` に URL を足して上を流す

## 顔アイコン(攻略サイト)

`public/chars/<id>.jpg` は GameWith・Game8 のキャラページで**キャラ名が付いている画像**から作る。名前と絵の対応は攻略サイトの表記に従う。

```bash
W=/tmp/zzz-scrape                     # fetch.py で gwc・g8c を取得済みの作業ディレクトリ
python3 -I scripts/scrape/icons.py $W $W/icons.json   # 名前つき画像のURLを抜き出す(faces.json の art/gwIcon/g8Icon の元)
python3 -I scripts/scrape/make_faces.py $W            # faces.json から 392x180 の顔の帯を作る
```

- `faces.json` … キャラごとに GameWith の記事画像(art)・GameWith のアイコン・Game8 のアイコンのURLと、art 上の顔の位置
  - 3枚とも同じキャラが描かれていることを並べて目で確認してある(2026-12-09)
  - 顔の位置はアニメ顔検出(lbpcascade_animeface)で取ったもの(`顔検出`)と、仮面・獣人などで取れず目で決めたもの(`目視`)
- キャラを足したら `icons.py` の出力から faces.json に1行足し、顔の位置を決めて `make_faces.py` を流す
