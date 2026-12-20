"""Fills Amazon picks with the official title and photo from Amazon's Product Advertising API (PA-API 5).
Needs the API keys that Amazon gives you once your Associates account has qualifying sales:
GitHub secrets AMAZON_ACCESS_KEY and AMAZON_SECRET_KEY. Without them this script does nothing.
Amazon is moving affiliates to its newer Creators API: if PA-API access is closed for your account,
only the request function in this file has to change.
Prices and ratings are never stored (Amazon prices change every hour and must be shown live).
Photos stay on Amazon's servers: the site links to them, it never copies them.
NOT TESTED against the live API yet: it was written before API access was available."""
import datetime, hashlib, hmac, json, os, sys, urllib.request

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
HOST, REGION, PATH = "webservices.amazon.fr", "eu-west-1", "/paapi5/getitems"
SERVICE = "ProductAdvertisingAPI"

def sign(key, msg):
    return hmac.new(key, msg.encode(), hashlib.sha256).digest()

def call(access, secret, tag, asins):
    body = json.dumps({
        "ItemIds": asins, "PartnerTag": tag, "PartnerType": "Associates", "Marketplace": "www.amazon.fr",
        "Resources": ["ItemInfo.Title", "ItemInfo.ByLineInfo", "ItemInfo.Features", "Images.Primary.Large"]})
    now = datetime.datetime.utcnow(); amz = now.strftime("%Y%m%dT%H%M%SZ"); day = now.strftime("%Y%m%d")
    target = "com.amazon.paapi5.v1.ProductAdvertisingAPIv1.GetItems"
    headers = {"content-encoding": "amz-1.0", "content-type": "application/json; charset=utf-8", "host": HOST, "x-amz-date": amz, "x-amz-target": target}
    signed = ";".join(sorted(headers))
    canon = "POST\n%s\n\n%s\n%s\n%s" % (PATH, "".join("%s:%s\n" % (k, headers[k]) for k in sorted(headers)), signed, hashlib.sha256(body.encode()).hexdigest())
    scope = "%s/%s/%s/aws4_request" % (day, REGION, SERVICE)
    to_sign = "AWS4-HMAC-SHA256\n%s\n%s\n%s" % (amz, scope, hashlib.sha256(canon.encode()).hexdigest())
    k = sign(sign(sign(sign(("AWS4" + secret).encode(), day), REGION), SERVICE), "aws4_request")
    sig = hmac.new(k, to_sign.encode(), hashlib.sha256).hexdigest()
    headers["Authorization"] = "AWS4-HMAC-SHA256 Credential=%s/%s, SignedHeaders=%s, Signature=%s" % (access, scope, signed, sig)
    req = urllib.request.Request("https://%s%s" % (HOST, PATH), data=body.encode(), headers=headers, method="POST")
    with urllib.request.urlopen(req, timeout=40) as r:
        return json.loads(r.read())

def main():
    access, secret = os.environ.get("AMAZON_ACCESS_KEY", ""), os.environ.get("AMAZON_SECRET_KEY", "")
    if not access or not secret:
        print("Amazon API keys not set: skipped"); return
    cfg = json.load(open(os.path.join(ROOT, "data/amazon_asins.json"), encoding="utf-8"))
    path = os.path.join(ROOT, "data/picks.json"); data = json.load(open(path, encoding="utf-8")); picks = data["picks"]
    items = cfg["items"]; changed = False
    for i in range(0, len(items), 10):
        chunk = items[i:i + 10]
        try:
            res = call(access, secret, cfg["tag"], [c["asin"] for c in chunk])
        except Exception as e:
            print("Amazon API error:", type(e).__name__, getattr(e, "code", "")); return
        found = {it["ASIN"]: it for it in res.get("ItemsResult", {}).get("Items", [])}
        for c in chunk:
            it = found.get(c["asin"])
            if not it: print("not found", c["asin"]); continue
            title = (it.get("ItemInfo", {}).get("Title", {}) or {}).get("DisplayValue", "")
            img = ((it.get("Images", {}).get("Primary", {}) or {}).get("Large", {}) or {}).get("URL", "")
            if not img.startswith("https://m.media-amazon.com/"): continue
            p = next((x for x in picks if x["id"] == c["id"]), None)
            if not p:
                p = {"id": c["id"], "sample": False, "cat": c["cat"], "name": title[:110] or c["id"], "seller": "Amazon",
                     "url": "https://www.amazon.fr/dp/%s?tag=%s" % (c["asin"], cfg["tag"]), "priceMin": None, "priceMax": None,
                     "deal": None, "returns": "See Amazon's return policy", "halal": None,
                     "why": "Listed on Amazon.fr.", "checked": datetime.date.today().isoformat(), "keywords": title.lower(),
                     "details": {"about": "", "pros": [], "cons": ["Price and stock change, so check them on Amazon"], "specs": [{"label": "Amazon code (ASIN)", "value": c["asin"]}]}}
                picks.append(p)
            if p.get("amazonImage") != img:
                p["amazonImage"] = img; changed = True
            p["checked"] = datetime.date.today().isoformat()
    if changed:
        json.dump(data, open(path, "w", encoding="utf-8"), ensure_ascii=False, indent=2); open(path, "a").write("\n")
    print("done, changed=%s" % changed)

if __name__ == "__main__":
    main()
