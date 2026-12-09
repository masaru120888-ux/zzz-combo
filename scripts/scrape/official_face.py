"""公式サイトのキャラクター紹介の顔アイコンを public/chars の形式(392x180 jpg)にする。

顔アイコンは https://zenless.hoyoverse.com/ja-jp/character?id=<ID> を開いた時に
読み込まれる 227x70 の平行四辺形の透過PNG。既存の画像と同じく背景 #1e1e1e に置く。

  python3 scripts/scrape/official_face.py   (リポジトリ直下で実行)
"""
import io
import time
import urllib.request

from PIL import Image

# id -> (公式サイトのキャラクター紹介の id, 顔アイコンのURL)  2026-12-09 取得
FACES = {
    "robin": (166651, "https://fastcdn.hoyoverse.com/content-v2/nap/166651/89734bd0136b53214697631d0b91e3bd_6948467760024032672.png"),
    "sunbringer": (167019, "https://fastcdn.hoyoverse.com/content-v2/nap/167019/919e221697f809dd803418ab3f665a5e_4764898802482815707.png"),
    "roxy": (165591, "https://fastcdn.hoyoverse.com/content-v2/nap/165591/7b532330df9e5ec9181ae5784ec199e2_9059698245285625341.png"),
}


def compose(png: bytes) -> Image.Image:
    im = Image.open(io.BytesIO(png)).convert("RGBA")
    h = 140
    w = round(im.width * h / im.height)
    im = im.resize((w, h), Image.LANCZOS)
    bg = Image.new("RGBA", (392, 180), (30, 30, 30, 255))
    bg.alpha_composite(im, ((392 - w) // 2, 22))
    return bg.convert("RGB")


def main():
    for cid, (_, url) in FACES.items():
        with urllib.request.urlopen(url, timeout=30) as r:
            png = r.read()
        compose(png).save(f"public/chars/{cid}.jpg", quality=90)
        print("saved", cid)
        time.sleep(1)


if __name__ == "__main__":
    main()
