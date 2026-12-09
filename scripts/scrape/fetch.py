# urls.json の攻略ページを取得して work/gwc・work/g8c に保存する(1秒間隔)
#   python3 -I scripts/scrape/fetch.py <work_dir>
import json, os, sys, time, urllib.request

work = sys.argv[1]
urls = json.load(open(os.path.join(os.path.dirname(__file__), "urls.json"), encoding="utf8"))
for sub in ("gwc", "g8c"):
    os.makedirs(os.path.join(work, sub), exist_ok=True)
for cid, u in urls.items():
    for sub, url in (("gwc", u["gameWith"]), ("g8c", u["game8"])):
        path = os.path.join(work, sub, f"{cid}.html")
        if os.path.exists(path) and os.path.getsize(path) > 0:
            continue
        req = urllib.request.Request(url, headers={"User-Agent": "Mozilla/5.0"})
        with urllib.request.urlopen(req, timeout=30) as r, open(path, "wb") as f:
            f.write(r.read())
        time.sleep(1)
print("ok", len(urls))
