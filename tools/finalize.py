"""Final pass over every page. Safe to run again after any change:  python tools/finalize.py
- privacy/consent script on every page
- Content-Security-Policy tightened (frames only for click-to-load videos and comments)
- cache-busting version on local CSS/JS (change VERSION when you publish an update)
- social preview tags (Open Graph + X/Twitter) on every page
- hreflang only for translations that really exist
- structured data (Organization + WebSite search) on the home page, no review markup
- sitemap.xml rebuilt from the pages that exist, with language alternates"""
import re, os, glob, datetime, json

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
os.chdir(ROOT)
BASE = "https://www.theworthpick.com/"
VERSION = "20261203"
LANGS = ["en", "fr", "es", "it", "de", "ru", "zh"]
TODAY = datetime.date.today().isoformat()

pages = sorted([p for p in glob.glob("*.html")] + [p for l in LANGS[1:] for p in glob.glob(l + "/*.html")])

def url_of(p):
    if p == "index.html":
        return BASE
    return BASE + p

for p in pages:
    s = open(p, encoding="utf-8").read()
    pre = "../" if "/" in p else ("/" if p == "404.html" else "")

    # 1. privacy layer
    if "assets/js/privacy.js" not in s:
        s = re.sub(r'(<script src="[^"]*assets/js/site\.js[^"]*" defer></script>)', r'\1\n  <script src="' + pre + 'assets/js/privacy.js" defer></script>', s, count=1)

    # 2. Content-Security-Policy
    frames = "https://www.youtube-nocookie.com" + (" https://giscus.app" if "comments" in p else "")
    def csp(m):
        c = m.group(1)
        c = re.sub(r"\s*frame-src [^;]*;?", "", c)
        c = re.sub(r"\s*upgrade-insecure-requests;?", "", c)
        c = re.sub(r"\s*manifest-src [^;]*;?", "", c)
        c = c.rstrip("; ") + f"; frame-src {frames}; manifest-src 'self'; upgrade-insecure-requests"
        return f'<meta http-equiv="Content-Security-Policy" content="{c}">'
    s = re.sub(r'<meta http-equiv="Content-Security-Policy" content="([^"]*)">', csp, s, count=1)

    # 3. cache busting on local css/js
    s = re.sub(r'((?:href|src)="(?:\.\./|/)?assets/(?:css|js)/[^"?]+\.(?:css|js))(?:\?v=\d+)?"', r'\1?v=' + VERSION + '"', s)

    # 4. social preview tags
    title = re.search(r"<title>(.*?)</title>", s).group(1)
    desc = re.search(r'<meta name="description" content="([^"]*)">', s).group(1)
    lang = re.search(r'<html lang="([a-z]+)"', s).group(1)
    s = re.sub(r'\s*<meta property="og:[^"]*" content="[^"]*">', "", s)
    s = re.sub(r'\s*<meta name="twitter:[^"]*" content="[^"]*">', "", s)
    og = (f'\n  <meta property="og:type" content="website">\n  <meta property="og:site_name" content="WorthPick">'
          f'\n  <meta property="og:title" content="{title}">\n  <meta property="og:description" content="{desc}">'
          f'\n  <meta property="og:url" content="{url_of(p)}">\n  <meta property="og:locale" content="{ {"en":"en_GB","fr":"fr_FR","es":"es_ES","it":"it_IT","de":"de_DE","ru":"ru_RU","zh":"zh_CN"}[lang] }">'
          f'\n  <meta property="og:image" content="{BASE}assets/og-image.png">\n  <meta property="og:image:width" content="1200">\n  <meta property="og:image:height" content="630">'
          f'\n  <meta property="og:image:alt" content="WorthPick logo and the line: original products from official stores, checked by hand.">'
          f'\n  <meta name="twitter:card" content="summary_large_image">')
    s = re.sub(r'(<meta name="theme-color" content="#131417" media="\(prefers-color-scheme: dark\)">)', lambda m: m.group(1) + og, s, count=1)

    # 5. hreflang: keep only translations that exist (legal pages handle their own)
    has_translation = any(os.path.exists(l + "/" + os.path.basename(p)) for l in LANGS[1:])
    if "/" not in p and not has_translation:
        s = re.sub(r'\s*<link rel="alternate" hreflang="[^"]*" href="[^"]*">', "", s)
        if p != "404.html":
            s = re.sub(r'(<link rel="canonical" href="[^"]*">)', lambda m: m.group(1) + f'\n  <link rel="alternate" hreflang="en" href="{url_of(p)}">\n  <link rel="alternate" hreflang="x-default" href="{url_of(p)}">', s, count=1)

    # 6. structured data on the home page (honest: no ratings or reviews markup)
    if p == "index.html" and "application/ld+json" not in s:
        ld = {"@context": "https://schema.org", "@graph": [
            {"@type": "Organization", "@id": BASE + "#org", "name": "WorthPick", "url": BASE, "logo": BASE + "assets/logo/icon-512.png",
             "email": "omarsiddique.sit@gmail.com"},
            {"@type": "WebSite", "@id": BASE + "#site", "name": "WorthPick", "url": BASE, "publisher": {"@id": BASE + "#org"}, "inLanguage": "en",
             "potentialAction": {"@type": "SearchAction", "target": BASE + "picks.html?q={search_term_string}", "query-input": "required name=search_term_string"}}]}
        s = s.replace("</head>", '  <script type="application/ld+json">' + json.dumps(ld, ensure_ascii=False) + "</script>\n</head>", 1)

    # 7. every link that opens a new tab cannot reach back into WorthPick
    s = re.sub(r'<a ([^>]*?)target="_blank"(?![^>]*rel=)([^>]*)>', r'<a \1target="_blank" rel="noopener"\2>', s)

    open(p, "w", encoding="utf-8").write(s)

# 8. sitemap with language alternates
urls = []
for p in pages:
    if p == "404.html":
        continue
    name = os.path.basename(p)
    alts = [l for l in LANGS if os.path.exists((l + "/" if l != "en" else "") + name)]
    x = f"  <url>\n    <loc>{url_of(p)}</loc>\n    <lastmod>{TODAY}</lastmod>\n"
    if len(alts) > 1:
        for l in alts:
            x += f'    <xhtml:link rel="alternate" hreflang="{l}" href="{url_of((l + "/" if l != "en" else "") + name)}"/>\n'
    urls.append(x + "  </url>\n")
open("sitemap.xml", "w", encoding="utf-8").write('<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">\n' + "".join(urls) + "</urlset>\n")
print("finalized", len(pages), "pages; sitemap has", len(urls), "addresses")
