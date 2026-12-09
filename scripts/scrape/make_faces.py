"""攻略サイトのキャラ画像から public/chars/<id>.jpg (392x180 の顔の帯) を作る。

  python3 -I scripts/scrape/make_faces.py <work_dir>    (リポジトリ直下で実行)

faces.json の内容:
- art / gwIcon / g8Icon: icons.py が GameWith・Game8 のキャラページから名前で拾った画像のURL。
  3つとも同じキャラが描かれていることを並べて目で確認済み(2026-12-09)
- face: art(GameWith の記事画像)上の [顔の中心x, 目の高さy, 顔の幅]。
  アニメ顔検出(lbpcascade_animeface)で取れたものは「顔検出」、仮面・獣人などで取れないものは「目視」
art は work_dir/art/<id> に保存し、2回目以降は再取得しない。
"""
import json
import os
import sys
import time
import urllib.request

from PIL import Image

W, H = 392, 180        # 既存の public/chars と同じ大きさ
ZOOM = 2.3             # 帯の幅 = 顔の幅 x ZOOM
BG = (30, 30, 30, 255)  # 透過部分の背景(#1e1e1e)

here = os.path.dirname(os.path.abspath(__file__))
faces = json.load(open(os.path.join(here, "faces.json"), encoding="utf8"))
work = os.path.join(sys.argv[1], "art")
os.makedirs(work, exist_ok=True)

for cid, f in faces.items():
    path = os.path.join(work, cid)
    if not os.path.exists(path):
        req = urllib.request.Request(f["art"], headers={"User-Agent": "Mozilla/5.0"})
        with urllib.request.urlopen(req, timeout=30) as r:
            open(path, "wb").write(r.read())
        time.sleep(1)
    im = Image.open(path).convert("RGBA")
    cx, ey, fw = f["face"]
    bw = ZOOM * fw
    bh = bw * H / W
    cy = ey + 0.12 * bh  # 目が帯の中央より少し上に来るように
    box = (round(cx - bw / 2), round(cy - bh / 2), round(cx + bw / 2), round(cy + bh / 2))
    canvas = Image.new("RGBA", (box[2] - box[0], box[3] - box[1]), BG)
    part = im.crop((max(box[0], 0), max(box[1], 0), min(box[2], im.width), min(box[3], im.height)))
    canvas.alpha_composite(part, (max(-box[0], 0), max(-box[1], 0)))
    canvas.convert("RGB").resize((W, H), Image.LANCZOS).save(f"public/chars/{cid}.jpg", quality=90)
print("ok", len(faces))
