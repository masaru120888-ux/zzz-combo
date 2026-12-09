"""攻略サイトのキャラページから、名前つきのキャラ画像のURLを抜き出す。

  python3 -I scripts/scrape/icons.py <work_dir> <out.json>

work_dir には fetch.py で取得した gwc/<id>.html・g8c/<id>.html がある前提。
- art   : GameWith の記事画像(710x710・背景透過)。alt がページ題名のキャラ名と一致するもの
- gwIcon: GameWith のキャラアイコン(100x100)。alt がキャラ名と一致するもの
- g8Icon: Game8 のキャラアイコン(100x100)。alt が「<キャラ名>画像」のもの
3つとも各サイトが画像にキャラ名を付けているので、名前と絵の対応はサイトの表記に従う。
"""
import collections
import html
import json
import os
import re
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from curated import ALIAS  # noqa: E402  攻略サイトの表記ゆれ → キャラid

work, out_path = sys.argv[1], sys.argv[2]
urls = json.load(open(os.path.join(os.path.dirname(__file__), "urls.json"), encoding="utf8"))


def norm(s: str) -> str:
    return re.sub(r"[・「」\s]", "", s)


NAME2ID = {norm(u["name"]): cid for cid, u in urls.items()}
NAME2ID.update({norm(k): v for k, v in ALIAS.items()})
# 相性表には出てこない Game8 のフルネーム(alt「ベン・ビガー画像」などで確認)
NAME2ID.update({norm("ベン・ビガー"): "ben", norm("ビリー・キッド"): "billy"})


def who(label: str):
    """画像の alt からキャラidを引く。「星見雅(ミヤビ)」のような読み仮名は外す"""
    return NAME2ID.get(norm(re.sub(r"[(（].*?[)）]", "", label)))


def imgs(page: str):
    for m in re.finditer(r"<img[^>]+>", page):
        tag = m.group(0)
        alt = re.search(r'alt="([^"]*)"', tag)
        src = re.search(r'data-src="(https?://[^"]+)"', tag) or re.search(r'src="(https?://[^"]+)"', tag)
        if alt and src:
            yield html.unescape(alt.group(1)).strip(), src.group(1)


pages = {}
for cid in urls:
    pages[cid] = tuple(
        open(os.path.join(work, sub, f"{cid}.html"), encoding="utf8", errors="replace").read() for sub in ("gwc", "g8c")
    )

# アイコンはどのページに載っていても名前で引けるよう、全ページ分を集める
gw_icons, g8_icons = collections.defaultdict(collections.Counter), collections.defaultdict(collections.Counter)
for gw, g8 in pages.values():
    for a, s in imgs(gw):
        if "/zenless/gacha/chara" in s and who(a):
            gw_icons[who(a)][s] += 1
    for a, s in imgs(g8):
        if a.endswith("画像") and "img.game8.jp" in s and who(a[:-2]):
            g8_icons[who(a[:-2])][s] += 1

out = {}
for cid, u in urls.items():
    gw, _ = pages[cid]
    # 記事画像はそのキャラ自身のページで、alt がそのキャラの名前のもの
    art = next((s for a, s in imgs(gw) if "img.gamewith.jp/img/" in s and who(a) == cid), None)
    pick = lambda c: c[cid].most_common(1)[0][0] if c[cid] else None
    out[cid] = {
        "name": u["name"],
        "art": art,
        "gwIcon": pick(gw_icons),
        "g8Icon": pick(g8_icons),
        "conflicts": {k: len(c[cid]) for k, c in (("gwIcon", gw_icons), ("g8Icon", g8_icons)) if len(c[cid]) > 1},
    }

json.dump(out, open(out_path, "w", encoding="utf8"), ensure_ascii=False, indent=1)
for cid, d in out.items():
    miss = [k for k in ("art", "gwIcon", "g8Icon") if not d[k]]
    print(cid, d["name"], ("MISSING " + ",".join(miss)) if miss else "ok", d["conflicts"] or "")
