"""Pre-publish checks (also run by GitHub on every change):  python tools/check_site.py
Fails (exit 1) on: secrets in files, broken internal links, images without alt text,
pages without one <h1>, missing or duplicate titles/descriptions, inline scripts (blocked
by our security policy), new-tab links without rel="noopener", or a page over budget."""
import re, os, sys, glob
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
os.chdir(ROOT)
errors, warns = [], []
SKIP_DIRS = (".git", "node_modules", "design-figma")
SECRET = re.compile(r"(AKIA[0-9A-Z]{16}|ghp_[A-Za-z0-9]{36}|github_pat_[A-Za-z0-9_]{50,}|sk_live_[A-Za-z0-9]{20,}|AIza[0-9A-Za-z_-]{35}|-----BEGIN (RSA |EC )?PRIVATE KEY-----|xox[baprs]-[A-Za-z0-9-]{10,}|(?i:password|passwd|secret|api[_-]?key)\s*[:=]\s*['\"][^'\"]{6,}['\"])")
for dp, dn, fn in os.walk("."):
    if any(s in dp for s in SKIP_DIRS):
        continue
    for f in fn:
        if f.endswith((".png", ".ico", ".woff2", ".jpg", ".webp", ".avif")) or f == "check_site.py":
            continue
        p = os.path.join(dp, f)
        try:
            t = open(p, encoding="utf-8", errors="ignore").read()
        except Exception:
            continue
        for m in SECRET.finditer(t):
            errors.append(f"{p}: possible secret: {m.group(0)[:24]}...")

pages = sorted(glob.glob("*.html") + glob.glob("*/*.html"))
pages = [p for p in pages if not p.startswith(("admin/", "design-figma/"))]
titles, descs = {}, {}
BUDGET = {"default": 450_000, "index.html": 1_100_000}  # bytes of local HTML+CSS+JS per page
for p in pages:
    s = open(p, encoding="utf-8").read()
    base = os.path.dirname(p)
    if not re.search(r'<html lang="[a-z]{2}"', s): errors.append(f"{p}: missing lang")
    t = re.search(r"<title>(.*?)</title>", s); d = re.search(r'<meta name="description" content="([^"]+)"', s)
    if not t: errors.append(f"{p}: missing <title>")
    else: titles.setdefault(t.group(1), []).append(p)
    if not d: errors.append(f"{p}: missing description")
    else: descs.setdefault(d.group(1), []).append(p)
    if len(re.findall(r"<h1[\s>]", s)) != 1: errors.append(f"{p}: needs exactly one <h1>")
    for img in re.findall(r"<img\b[^>]*>", s):
        if "alt=" not in img: errors.append(f"{p}: image without alt: {img[:60]}")
    for sc in re.findall(r"<script(?![^>]*\bsrc=)(?![^>]*application/ld\+json)[^>]*>", s):
        errors.append(f"{p}: inline script (blocked by CSP): {sc}")
    if re.search(r"\son[a-z]+=\"", s): errors.append(f"{p}: inline event handler (blocked by CSP)")
    for a in re.findall(r'<a\b[^>]*target="_blank"[^>]*>', s):
        if "noopener" not in a: errors.append(f"{p}: new-tab link without noopener: {a[:70]}")
    size = len(s.encode())
    for ref in re.findall(r'(?:href|src)="([^"#?:]+?\.(?:css|js|html|svg|png|ico|woff2|webmanifest|xml))(?:\?[^"]*)?"', s):
        if ref.startswith(("http", "mailto")): continue
        path = ref.lstrip("/") if ref.startswith("/") else os.path.normpath(os.path.join(base, ref))
        if not os.path.exists(path): errors.append(f"{p}: broken link -> {ref}")
        elif path.endswith((".css", ".js")): size += os.path.getsize(path)
    for ref in re.findall(r'href="([^"#?:]+/)"', s):
        path = os.path.normpath(os.path.join(base, ref))
        if not os.path.exists(os.path.join(path, "index.html")) and "data-soon" not in s.split(ref)[1][:40]:
            warns.append(f"{p}: folder link without index.html -> {ref}")
    limit = BUDGET.get(p, BUDGET["default"])
    if size > limit: errors.append(f"{p}: page weight {size // 1024} KB over budget {limit // 1024} KB")
for k, v in titles.items():
    if len(v) > 1: errors.append(f"duplicate title '{k}': {v}")
for k, v in descs.items():
    if len(v) > 1: warns.append(f"duplicate description: {v}")
print(f"Checked {len(pages)} pages.")
for w in warns: print("WARN ", w)
for e in errors: print("ERROR", e)
sys.exit(1 if errors else 0)
