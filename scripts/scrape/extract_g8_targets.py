# Game8 のキャラページから「◯◯の会心率目標」などの目標ステータス表(初心者/モチーフあり/モチーフなし…の段階別)を抜き出す
#   python3 -I extract_g8_targets.py <g8c_dir> <out.json>
# 出典の表をそのまま写す。直すのは表記ゆれ(会心ダメ→会心ダメージ、2000→2,000、％→%)と、Pt の値に付いた % の消し忘れだけ
import re, html, json, sys, os

HEAD = re.compile(r'<h([23])[^>]*>(.*?)</h\1>', re.S)
STAT = {"会心ダメ": "会心ダメージ", "マスタリー": "異常マスタリー"}
POINT = ("異常マスタリー", "攻撃力", "衝撃力", "HP", "防御力")  # % が付かないステータス


def clean(x):
    x = re.sub(r'<br\s*/?>', '', x)
    x = re.sub(r'<[^>]+>', '', x)
    return re.sub(r'\s+', ' ', html.unescape(x)).strip()


def parse_table(tb):
    rows, emph = [], []
    for tr in re.findall(r'<tr.*?</tr>', tb, re.S):
        cells, marks = [], []
        for m in re.finditer(r'<t([hd])([^>]*)>(.*?)</t\1>', tr, re.S):
            span = re.search(r'colspan="?(\d+)', m.group(2))
            n = int(span.group(1)) if span else 1
            cells += [clean(m.group(3))] * n
            marks += ['a-red' in m.group(3)] * n
        if any(cells):
            rows.append(cells)
            emph.append(marks)
    return rows, emph


def stat_name(s):
    s = re.sub(r'^.*?の目標', '', s)
    return STAT.get(s, s)


def value(stat, v):
    v = v.replace("％", "%")
    if v in ("", "-"):
        return v
    if stat.startswith(POINT) and re.fullmatch(r'[\d,]+%', v):
        v = v[:-1]
    return re.sub(r'(?<![\d.,])\d{4,}(?![\d.])', lambda m: f"{int(m.group(0)):,}", v)


def extract(src):
    heads = list(HEAD.finditer(src))
    for i, m in enumerate(heads):
        title = clean(m.group(2))
        if not re.search(r'目標|目安', title):
            continue
        level = m.group(1)
        end = next((h.start() for h in heads[i + 1:] if h.group(1) == "2" or level == "3"), len(src))
        seg = src[m.end():end]
        tb = re.search(r'<table.*?</table>', seg, re.S)
        if not tb:
            continue
        sub = HEAD.search(seg[:tb.start()])
        rows, emph = parse_table(tb.group(0))
        if rows[0][0]:  # 見出し行が無い表(「パンの目標攻撃力 | 3000以上」)
            cols, body, bemph = ["目標"], rows, emph
        else:
            cols, body, bemph = rows[0][1:], rows[1:], emph[1:]
        out_rows = []
        for r in body:
            st = stat_name(r[0])
            vals = (r[1:] + [""] * len(cols))[:len(cols)]
            out_rows.append([st, [value(st, v) for v in vals]])
        # 出典が赤字で強調している列(多くは「モチーフあり」)
        votes = [j for marks in bemph for j, on in enumerate(marks[1:]) if on and j < len(cols)]
        pick = max(set(votes), key=votes.count) if votes else None
        foot = re.search(r'<p class="a-footnote">(.*?)</p>', seg, re.S)
        res = {"head": clean(sub.group(2)) if sub else title, "cols": cols, "rows": out_rows}
        if pick is not None:
            res["pick"] = pick
        if foot:
            res["note"] = clean(foot.group(1)).lstrip("※▲ ")
        return res
    return None


if __name__ == '__main__':
    d, o = sys.argv[1], sys.argv[2]
    res = {}
    for f in sorted(os.listdir(d)):
        if f.endswith('.html'):
            t = extract(open(os.path.join(d, f), encoding='utf8', errors='ignore').read())
            if t:
                res[f[:-5]] = t
    json.dump(res, open(o, 'w', encoding='utf8'), ensure_ascii=False, indent=1)
    print('found', len(res), 'no table:', sorted(f[:-5] for f in os.listdir(d) if f.endswith('.html') and f[:-5] not in res))
