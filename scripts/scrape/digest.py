# 両サイトの生データから、キャラごとの構造化候補と要約用ダイジェストを作る
import re, json, sys, os
sys.path.insert(0, os.path.dirname(__file__))
from extract_gw import table_after, clean

def dedupe_name(s):
    s = s.split('\n')[0].strip()
    n = len(s)
    if n % 2 == 0 and s[:n // 2] == s[n // 2:]: return s[:n // 2]
    return s

def names_in(cell):
    out = []
    for line in cell.split('\n'):
        line = re.sub(r'[×xX]\s*\d.*$|（\d+セット）|限定S級|恒常S級|A級|B級', '', line).strip()
        if not line or line == 'など': continue
        out.append(dedupe_name(line))
    return out

def g8_build(path):
    src = open(path, encoding='utf8', errors='ignore').read()
    m = re.search(r'<h2[^>]*>[^<]*育成ビルド[^<]*</h2>', src)
    rows, _ = table_after(src, m.end())
    b = {'wEngine': None, 'partners': [], 'notes': [], 'set4': [], 'set2': [], 'main': {}, 'sub': ''}
    for i, r in enumerate(rows):
        if r and r[0] == '音動機' and i + 1 < len(rows):
            w, p = (rows[i + 1] + ['', ''])[:2]
            b['wEngine'] = dedupe_name(w)
            head, _, notes = p.partition('【解説】')
            b['partners'] = [x for x in names_in(head)]
            b['notes'] = [x.lstrip('・').strip() for x in notes.split('\n') if x.strip()]
        if r[:2] == ['4セット', '2セット'] and i + 1 < len(rows):
            b['set4'] = names_in(rows[i + 1][0]); b['set2'] = names_in(rows[i + 1][1]) if len(rows[i + 1]) > 1 else []
        if r and len(r) == 3 and all(x == '2セット' for x in r) and i + 1 < len(rows):
            b['set2'] = [n for c in rows[i + 1] for n in names_in(c)]  # 2セット×3 の構成
        if r == ['4', '5', '6'] and i + 1 < len(rows):
            b['main'] = {k: [x.strip() for x in v.split('\n') if x.strip()] for k, v in zip(['4', '5', '6'], rows[i + 1])}
        if r and 'ランダムステータス' in r[0] and i + 1 < len(rows):
            b['sub'] = rows[i + 1][0]
    return b

STAT = r'(?:開幕|戦闘中|最大)?(?:攻撃力|HP|防御力|会心率|会心ダメージ|異常マスタリー|異常掌握|マスタリー|貫通率|貫通値|衝撃力|エネルギー自動回復|エネルギー回復|シャープネス)'
def thresholds(text):
    sents = re.split(r'(?<=[。\n])', text)
    out = []
    for s in sents:
        s = s.strip()
        if re.search(STAT, s) and re.search(r'\d{2,5}\s*(?:%|Pt|以上|まで|程度|前後|を目指|で最大|が上限|上限)', s):
            out.append(s[:220])
    return out

if __name__ == '__main__':
    # 作業ディレクトリ(fetch.py の保存先)で実行する: gw_raw.json / g8_raw.json / dl/ を読む
    urls = {k: {'name': v['name'], 'gw': v['gameWith'], 'g8': v['game8']}
            for k, v in json.load(open(os.path.join(os.path.dirname(__file__), 'urls.json'), encoding='utf8')).items()}
    gw = json.load(open('gw_raw.json', encoding='utf8'))
    g8 = json.load(open('g8_raw.json', encoding='utf8'))
    res = {}
    for cid, u in urls.items():
        b = g8_build(f'g8c/{cid}.html')
        texts = [g8[cid].get('text', ''), gw[cid].get('buildNote', ''), gw[cid].get('targetNote', '')] + b['notes']
        th = []
        for t in texts:
            for s in thresholds(t):
                if s not in th: th.append(s)
        res[cid] = {'name': u['name'], 'gw': u['gw'], 'g8': u['g8'], 'g8head': g8[cid].get('head'), 'g8build': b,
                    'thresholdCandidates': th, 'gwTarget': gw[cid].get('targetTable'), 'gwTargetHead': gw[cid].get('targetHead'),
                    'gwPartners': gw[cid].get('partnerTable'), 'addAbility': gw[cid].get('addAbility')}
    json.dump(res, open('digest.json', 'w', encoding='utf8'), ensure_ascii=False, indent=1)
    bad = [k for k, v in res.items() if not (v['g8build']['main'] and (v['g8build']['set4'] or v['g8build']['set2']) and v['g8build']['sub'])]
    print('incomplete g8 build:', bad)
