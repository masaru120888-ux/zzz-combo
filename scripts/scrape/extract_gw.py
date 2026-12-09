# GameWith のキャラページから、ビルド・相性・追加能力を抜き出す(生データ)
import re, html, json, sys, os

def clean(s):
    s = re.sub(r'<(script|style)[^>]*>.*?</\1>', '', s, flags=re.S)
    s = re.sub(r'<img[^>]*alt="([^"]*)"[^>]*>', lambda m: m.group(1).replace('の画像', '').replace('画像', ''), s)
    s = re.sub(r'<br\s*/?>', '\n', s)
    s = re.sub(r'</(p|li|div)>', '\n', s)
    s = html.unescape(re.sub(r'<[^>]+>', '', s))
    s = re.sub(r'[ \t　]+', ' ', s)
    return re.sub(r'\n\s*', '\n', s).strip()

def table_after(src, pos):
    i = src.find('<table', pos)
    if i < 0: return None, -1
    j = src.find('</table>', i)
    rows = []
    for tr in re.findall(r'<tr[^>]*>(.*?)</tr>', src[i:j], re.S):
        rows.append([clean(c) for c in re.findall(r'<t[dh][^>]*>(.*?)</t[dh]>', tr, re.S)])
    return rows, j

def text_between(src, a, b_keys):
    seg = src[a:a + 20000]
    ends = [seg.find(k) for k in b_keys if seg.find(k) > 0]
    return clean(seg[:min(ends)] if ends else seg[:4000])

def extract(path):
    src = open(path, encoding='utf8', errors='ignore').read()
    out = {}
    # モチーフビルド表と目標ステータス(最初のもの=モチーフ)
    m = re.search(r'<h2[^>]*>[^<]*おすすめビルド\s*</h2>', src)
    if m:
        h3 = re.search(r'<h3[^>]*>(.*?)</h3>', src[m.end():m.end() + 5000], re.S)
        out['buildName'] = clean(h3.group(1)) if h3 else ''
        rows, j = table_after(src, m.end())
        out['buildTable'] = rows
        tm = re.search(r'<h4[^>]*>\s*目標ステータス[^<]*</h4>', src[j:j + 20000])
        out['buildNote'] = text_between(src, j, ['目標ステータス'])
        if tm:
            k = j + tm.end()
            rows2, j2 = table_after(src, k)
            out['targetHead'] = clean(tm.group(0))
            out['targetTable'] = rows2
            out['targetNote'] = text_between(src, j2, ['<h2', '<h3', '<h4'])
    # 相性の良いキャラ
    p = src.find('>相性の良いキャラ<')
    if p > 0:
        rows, j = table_after(src, p)
        out['partnerTable'] = rows
        out['partnerNote'] = text_between(src, j, ['おすすめのボンプ', '<h2', '<h3'])
    # 追加能力(スキル効果の中の「追加能力：名前 … 時に発動：効果」)
    t = clean(src).replace('\n', ' ')
    for m in re.finditer(r'追加能力[：:]\s*(.{1,40}?)\s*((?:チーム|編成|メンバー)[^：:]{0,160}?時に発動)[：:]\s*(.*?)(?:※一部のデータ|$)', t):
        out['addAbility'] = {'name': m.group(1), 'cond': m.group(2), 'effect': m.group(3)[:1500].strip()}
        break
    return out

if __name__ == '__main__':
    src_dir, out_path = sys.argv[1], sys.argv[2]
    res = {}
    for f in sorted(os.listdir(src_dir)):
        res[f[:-5]] = extract(os.path.join(src_dir, f))
    json.dump(res, open(out_path, 'w', encoding='utf8'), ensure_ascii=False, indent=1)
    for k, v in res.items():
        print(k, {kk: (len(vv) if isinstance(vv, list) else 'ok') for kk, vv in v.items()})
