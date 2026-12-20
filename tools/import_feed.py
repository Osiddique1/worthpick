"""Imports products from affiliate-network product feeds (Awin, Impact, Tradedoubler CSV exports).
Runs daily on GitHub (.github/workflows/feeds.yml). Reads data/feeds.json. Each feed's link is a
GitHub secret, never written in a file. Only products the network supplies are used: official name,
photo and affiliate link. New products are added up to max_new per run; products that leave the
feed (or go out of stock) are removed. Photos are downloaded into assets/img/products.

Manual test with a local file:  python tools/import_feed.py --test name=path/to/feed.csv
"""
import csv, gzip, hashlib, io, json, os, re, sys, urllib.request, datetime, time

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
PICKS = os.path.join(ROOT, "data/picks.json")
IMG_DIR = os.path.join(ROOT, "assets/img/products")
TODAY = datetime.date.today().isoformat()

# Column names used by the main networks. The first one found is used.
COLS = {
    "name":  ["product_name", "name", "title", "productname"],
    "link":  ["aw_deep_link", "deep_link", "affiliate_link", "url", "producturl", "product_url", "tracking_link"],
    "image": ["merchant_image_url", "aw_image_url", "image_url", "image_link", "imageurl", "image"],
    "desc":  ["description", "product_short_description", "short_description"],
    "price": ["search_price", "price", "store_price", "currentprice"],
    "stock": ["in_stock", "stock_status", "availability", "instock"],
    "id":    ["merchant_product_id", "aw_product_id", "product_id", "sku", "id"],
    "brand": ["brand_name", "brand", "manufacturer"],
}

def pick_col(header, names):
    low = {h.strip().lower(): h for h in header}
    for n in names:
        if n in low:
            return low[n]
    return None

def fetch(url):
    req = urllib.request.Request(url, headers={"User-Agent": "WorthPickFeedBot/1.0"})
    with urllib.request.urlopen(req, timeout=60) as r:
        raw = r.read()
    if raw[:2] == b"\x1f\x8b":
        raw = gzip.decompress(raw)
    return raw.decode("utf-8-sig", errors="replace")

def https_only(u):
    return bool(re.match(r"^https://[^\s\"'<>]+$", u or ""))

def clean(s, n):
    s = re.sub(r"<[^>]+>", " ", s or "")
    s = re.sub(r"\s+", " ", s).strip()
    return s[:n]

def in_stock(v):
    v = (v or "").strip().lower()
    return v == "" or v in ("1", "true", "yes", "y", "in stock", "in_stock", "instock", "en stock")

def to_price(v):
    v = re.sub(r"[^\d,.]", "", v or "")
    if "," in v and "." in v:
        v = v.replace(",", "") if v.rfind(".") > v.rfind(",") else v.replace(".", "").replace(",", ".")
    else:
        v = v.replace(",", ".")
    try:
        p = round(float(v), 2)
        return p if p > 0 else None
    except ValueError:
        return None

def download_image(url, dest_base):
    req = urllib.request.Request(url, headers={"User-Agent": "WorthPickFeedBot/1.0"})
    with urllib.request.urlopen(req, timeout=40) as r:
        ctype = r.headers.get("Content-Type", "").split(";")[0].strip().lower()
        data = r.read(2_000_001)
    ext = {"image/jpeg": "jpg", "image/png": "png", "image/webp": "webp"}.get(ctype)
    if not ext or len(data) > 2_000_000 or len(data) < 500:
        return None
    os.makedirs(IMG_DIR, exist_ok=True)
    rel = "assets/img/products/%s.%s" % (dest_base, ext)
    open(os.path.join(ROOT, rel), "wb").write(data)
    return rel

def main():
    cfg = json.load(open(os.path.join(ROOT, "data/feeds.json"), encoding="utf-8"))
    data = json.load(open(PICKS, encoding="utf-8"))
    picks = data["picks"]
    tests = dict(a.split("=", 1) for a in sys.argv[2:]) if len(sys.argv) > 2 and sys.argv[1] == "--test" else {}
    changed = False
    for feed in cfg["feeds"]:
        name = feed["name"]
        src = tests.get(name)
        link = os.environ.get(feed["secret"], "").strip()
        if not src and not link:
            print("skip %s (no secret set)" % name); continue
        try:
            text = open(src, encoding="utf-8").read() if src else fetch(link)
        except Exception as e:
            print("feed %s failed: %s" % (name, type(e).__name__)); continue
        rows = list(csv.DictReader(io.StringIO(text), delimiter="\t" if text[:2000].count("\t") > text[:2000].count(",") else ","))
        if not rows:
            print("feed %s is empty" % name); continue
        h = rows[0].keys()
        col = {k: pick_col(h, v) for k, v in COLS.items()}
        if not (col["name"] and col["link"] and col["image"]):
            print("feed %s: missing name/link/image columns, skipped" % name); continue
        prefix = "f-%s-" % name
        keep = [w.lower() for w in feed.get("include", [])]
        seen, usable = set(), []
        for r in rows:
            nm = clean(r.get(col["name"]), 110); lk = (r.get(col["link"]) or "").strip(); im = (r.get(col["image"]) or "").strip()
            if not nm or not https_only(lk) or not https_only(im): continue
            if col["stock"] and not in_stock(r.get(col["stock"])): continue
            if keep and not any(w in nm.lower() for w in keep): continue
            key = (r.get(col["id"]) if col["id"] else None) or nm
            pid = prefix + hashlib.sha1(key.encode()).hexdigest()[:8]
            if pid in seen: continue
            seen.add(pid); usable.append((pid, nm, lk, im, r))
        by_id = {p["id"]: p for p in picks}
        # refresh or remove existing products of this feed
        for p in [p for p in picks if p["id"].startswith(prefix)]:
            if p["id"] not in seen:
                picks.remove(p); changed = True; print("removed", p["id"]); continue
            r = next(u for u in usable if u[0] == p["id"])
            pr = to_price(r[4].get(col["price"])) if col["price"] else None
            if pr and (p.get("priceMin") != pr):
                p["priceMin"] = p["priceMax"] = pr; changed = True
            p["checked"] = TODAY; p["url"] = r[2]
        have = sum(1 for p in picks if p["id"].startswith(prefix))
        added = 0
        for pid, nm, lk, im, r in usable:
            if pid in by_id or added >= feed.get("max_new", 3) or have >= feed.get("max_total", 10): continue
            pr = to_price(r.get(col["price"])) if col["price"] else None
            if not pr: continue
            try:
                img = download_image(im, pid)
            except Exception as e:
                img = None
            if not img: continue
            picks.append({
                "id": pid, "sample": False, "cat": feed["cat"], "name": nm, "seller": "Official brand store",
                "url": lk, "image": img, "priceMin": pr, "priceMax": pr, "deal": None,
                "returns": "See the store's return policy", "halal": None,
                "why": "From the official %s catalogue." % feed["merchant"], "checked": TODAY,
                "keywords": (nm + " " + feed["merchant"]).lower(),
                "details": {"about": clean(r.get(col["desc"]), 400) if col["desc"] else "", "pros": [], "cons": ["Price may change, check it in the store"], "specs": []}})
            added += 1; have += 1; changed = True; print("added", pid, nm)
    if changed:
        json.dump(data, open(PICKS, "w", encoding="utf-8"), ensure_ascii=False, indent=2)
        open(PICKS, "a").write("\n")
    print("done, changed=%s" % changed)

if __name__ == "__main__":
    main()
