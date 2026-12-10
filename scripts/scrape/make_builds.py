# 生データ(digest.json)と手書きの表(curated.py)から src/data/builds/<id>.json を作る
#   python3 -I make_builds.py <digest.json> <characters_dir> <out_dir> <sourceDate> [g8_targets.json]
#   g8_targets.json は extract_g8_targets.py の出力(Game8 の段階別の目標ステータス表)
import json, os, re, sys
sys.path.insert(0, os.path.dirname(__file__))
from curated import CORE, RULES, ALIAS, STAT

SPEC = "強攻|撃破|異常|支援|防護|命破|鋭御"

def norm(s):
    return re.sub(r"[「」『』・\s]", "", s or "")

def stat_label(head, name):
    s = re.sub(r"^.*?は", "", head or "")
    s = re.sub(r"(のビルドがおすすめ|ビルドがおすすめ|で育成するのがおすすめ|を盛ったビルドが強力|を上げるのがおすすめ|を重視したビルド)$", "", s)
    s = s.replace("会心率と会心ダメージ", "会心率・会心ダメージ")
    if not s.endswith(("重視", "特化")): s += "重視"
    return s

def ability(a):
    cond = a["cond"].replace("［", "[").replace("］", "]").replace("[命途]", "[命破]")
    cond = re.sub(r"^チーム(チーム)+", "チーム", cond).replace("自身自身", "自身")
    anym = {}
    specs = list(dict.fromkeys(re.findall(r"\[(" + SPEC + r")\]", cond)))
    if specs: anym["spec"] = specs
    if "同じ属性" in cond: anym["sameAttr"] = True
    if re.search(r"同じ陣営|同陣営", cond): anym["sameFaction"] = True
    if "パリィ支援" in cond: anym["other"] = "『パリィ支援』を発動できる仲間"
    effect = re.sub(r"\s+", " ", a["effect"]).strip()
    return {"name": a["name"].strip("「」『』 "), "cond": cond, "effect": effect[:700], "any": anym}

def main():
    digest_path, char_dir, out_dir, date = sys.argv[1:5]
    digest = json.load(open(digest_path, encoding="utf8"))
    tiers = json.load(open(sys.argv[5], encoding="utf8")) if len(sys.argv) > 5 else {}
    chars = {}
    for f in os.listdir(char_dir):
        if f.endswith(".json"):
            c = json.load(open(os.path.join(char_dir, f), encoding="utf8"))
            chars[c["id"]] = c
    by_name = {norm(c["name"]): cid for cid, c in chars.items()}
    by_name.update({norm(k): v for k, v in ALIAS.items()})
    unknown = {}

    def to_id(name):
        n = norm(re.sub(r"[（(].*?[）)]", "", name))
        return by_name.get(n)

    os.makedirs(out_dir, exist_ok=True)
    for cid, d in digest.items():
        name = chars[cid]["name"]
        b = d["g8build"]
        out = {"id": cid}
        core = {"stat": STAT.get(cid) or stat_label(d["g8head"], name), "headline": d["g8head"]}
        if cid in CORE:
            t, why, level = CORE[cid]
            core.update({"target": t, "why": why, "level": level})
        out["core"] = core
        if d.get("gwTarget"):
            rows = [r for r in d["gwTarget"][1:] if len(r) >= 2 and r[0]]
            out["targets"] = [[re.sub(r"\s*重要！", "", r[0]).replace("\n", ""), r[1].replace("\n", " ")] for r in rows]
            head = d.get("gwTargetHead") or ""
            note = head.replace("目標ステータス", "").strip().strip("()（）")
            out["targetNote"] = note or "開幕ステータス"
        if cid in tiers:
            out["targetTiers"] = tiers[cid]
        discs = {"four": b["set4"], "two": b["set2"]}
        out["build"] = {"wEngine": b["wEngine"], "discs": discs, "main": b["main"], "sub": b["sub"]}
        partners, seen = [], set()
        for r in (d.get("gwPartners") or [])[1:]:
            if not r or not r[0] or r[0] == "キャラ": continue
            pid = to_id(r[0])
            reason = re.sub(r"^おすすめ度", "", r[1] if len(r) > 1 else "")
            reason = " / ".join(x.strip(" ・┗") for x in re.split(r"[\n・]", reason) if x.strip(" ・┗"))
            key = pid or r[0]
            if key in seen or pid == cid: continue
            seen.add(key)
            p = {"name": chars[pid]["name"] if pid else r[0], "reason": reason, "site": "GameWith"}
            if pid: p = {"id": pid, **p}
            else: unknown.setdefault(r[0], []).append(cid)
            partners.append(p)
        for n in b["partners"]:
            pid = to_id(n)
            key = pid or n
            if key in seen or pid == cid: continue
            seen.add(key)
            p = {"name": chars[pid]["name"] if pid else n, "site": "Game8"}
            if pid: p = {"id": pid, **p}
            else: unknown.setdefault(n, []).append(cid)
            partners.append(p)
        out["partners"] = partners
        out["ability"] = ability(d["addAbility"])
        out["rules"] = [{"kind": k, "match": m, "text": t, "from": src} for k, m, t, src in RULES.get(cid, [])]
        out["sources"] = [[f"GameWith {d['name']}", d["gw"]], [f"Game8 {d['name']}", d["g8"]]]
        out["sourceDate"] = date
        out["verified"] = False
        with open(os.path.join(out_dir, f"{cid}.json"), "w", encoding="utf8") as f:
            json.dump(out, f, ensure_ascii=False, indent=2)
            f.write("\n")
    ids = sorted(digest)
    ident = lambda i: "b_" + i
    lines = ['import type { CharacterBuild } from "../types";']
    lines += [f'import {ident(i)} from "./{i}.json";' for i in ids]
    lines += ["", "// 理想ステータス・相性のデータ(1キャラ1ファイル)。scripts/scrape/make_builds.py が生成する", "export const BUILDS = [",
              *[f"  {ident(i)}," for i in ids], "] as unknown as CharacterBuild[];", "",
              "const BY_ID = new Map(BUILDS.map((b) => [b.id, b]));", "",
              "export function findBuild(id: string): CharacterBuild | undefined {", "  return BY_ID.get(id);", "}", ""]
    open(os.path.join(out_dir, "index.ts"), "w", encoding="utf8").write("\n".join(lines))
    print("written", len(digest))
    print("names not in app (kept as text):", {k: len(v) for k, v in sorted(unknown.items())})

main()
