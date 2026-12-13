"""Turns data/picks.json and data/site.json (edited in the /admin page or by hand) into
assets/js/picks.js, the file the website reads. Runs automatically on GitHub after each
admin save (.github/workflows/build.yml), or by hand:  python tools/build_picks.py"""
import json, os, re
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
data = json.load(open(os.path.join(ROOT, "data/picks.json"), encoding="utf-8"))
site = json.load(open(os.path.join(ROOT, "data/site.json"), encoding="utf-8"))
picks, details = [], {}
ID = re.compile(r"^[a-z0-9-]{1,40}$")
for p in data["picks"]:
    if not ID.match(p.get("id", "")):
        raise SystemExit("Pick id must be lowercase letters, numbers or dashes: %r" % p.get("id"))
    d = p.pop("details", {}) or {}
    if isinstance(d.get("specs"), list):
        d["specs"] = {s["label"]: s["value"] for s in d["specs"] if s.get("label")}
    details[p["id"]] = d
    picks.append(p)
out = ("/* GENERATED from data/picks.json and data/site.json by tools/build_picks.py. Edit those files (or use /admin), not this one.\n"
       "   SAMPLE DATA: replace each pick with a real, checked one before launch. Amazon: never type prices or ratings by hand. */\n"
       "window.WP_CATEGORIES = " + json.dumps(site["categories"], ensure_ascii=False, indent=1) + ";\n"
       "window.WP_PICKS = " + json.dumps(picks, ensure_ascii=False, indent=1) + ";\n"
       "window.WP_DETAILS = " + json.dumps(details, ensure_ascii=False, indent=1) + ";\n"
       "window.WP_CATEGORY_INFO = " + json.dumps(site["categoryInfo"], ensure_ascii=False, indent=1) + ";\n"
       "window.WP_NEEDS = " + json.dumps(site["needs"], ensure_ascii=False, indent=1) + ";\n")
open(os.path.join(ROOT, "assets/js/picks.js"), "w", encoding="utf-8").write(out)
print("picks.js written:", len(picks), "picks")
