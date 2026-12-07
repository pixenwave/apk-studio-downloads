# usage: python3 build_tools_json.py  (run inside htmlarttools/) -> writes tools.json from tools/*.html <title>
import json, os, re, html
out = []
for f in sorted(os.listdir("tools")):
    if not f.endswith(".html"): continue
    s = open(os.path.join("tools", f), encoding="utf-8", errors="replace").read()
    m = re.search(r"<title[^>]*>(.*?)</title>", s, re.I | re.S)
    title = html.unescape(m.group(1)).strip() if m and m.group(1).strip() else f[:-5]
    out.append({"file": "tools/" + f, "title": title, "size": os.path.getsize(os.path.join("tools", f))})
# same titles: add a number so tabs stay distinguishable
seen = {}
for t in out:
    n = seen[t["title"]] = seen.get(t["title"], 0) + 1
    if n > 1: t["title"] += f" {n}"
json.dump(out, open("tools.json", "w"), indent=1, ensure_ascii=False)
print(len(out), "tools")
