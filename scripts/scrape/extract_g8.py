# Game8 のキャラページから「育成ビルド」節を抜き出す(生データ)
import re, html, json, sys, os
sys.path.insert(0, os.path.dirname(__file__))
from extract_gw import clean, table_after

def extract(path):
    src = open(path, encoding='utf8', errors='ignore').read()
    out = {}
    m = re.search(r'<h2[^>]*>[^<]*育成ビルド[^<]*</h2>', src)
    if not m: return out
    h3 = re.search(r'<h3[^>]*>(.*?)</h3>', src[m.end():m.end() + 3000], re.S)
    out['head'] = clean(h3.group(1)) if h3 else ''
    end = re.search(r'<h2', src[m.end():])
    seg = src[m.end(): m.end() + (end.start() if end else 30000)]
    out['text'] = clean(seg)[:3000]
    return out

if __name__ == '__main__':
    d, o = sys.argv[1], sys.argv[2]
    res = {f[:-5]: extract(os.path.join(d, f)) for f in sorted(os.listdir(d))}
    json.dump(res, open(o, 'w', encoding='utf8'), ensure_ascii=False, indent=1)
    print('no build:', [k for k, v in res.items() if not v.get('head')])
