"""Builds every legal page (English at the root, other languages in /fr/, /es/ ...) from
tools/legal_content.py, using privacy.html's header and footer as the frame.
Also refreshes the "Legal" footer column on every page of the site.
Run from the website folder:  python tools/build_legal.py"""
import re, os, sys, glob
sys.path.insert(0, os.path.dirname(__file__))
from legal_content import L, PAGES, NOTE, LAST, UPDATED

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
os.chdir(ROOT)
BASE = "https://www.theworthpick.com/"
LANGS = ["en", "fr", "es", "it", "de", "ru", "zh"]
NAMES = {"en": "English", "fr": "Français", "es": "Español", "it": "Italiano", "de": "Deutsch", "ru": "Русский", "zh": "中文"}
FOOT = {
    "en": ["Legal notice", "Privacy policy", "Cookie policy", "Terms of use", "Refunds and returns", "Affiliate disclosure", "Accessibility", "Privacy choices"],
    "fr": ["Mentions légales", "Confidentialité", "Cookies", "CGU", "Remboursements", "Liens affiliés", "Accessibilité", "Choix de confidentialité"],
}

def legal_column(lang, prefix):
    labels = FOOT.get(lang, FOOT["en"])
    links = []
    for page, label in zip(PAGES, labels):
        has = page in L.get(lang, {})
        href = (page + ".html") if has else (prefix + page + ".html")
        links.append(f'        <a href="{href}">{label}</a>')
    links.append(f'        <button type="button" class="footer__link-btn" data-privacy-choices>{labels[7]}</button>')
    return '<nav class="footer__col" aria-label="Legal">\n        <h2>Legal</h2>\n' + "\n".join(links) + "\n      </nav>"

def set_legal_column(html, lang, prefix):
    return re.sub(r'<nav class="footer__col" aria-label="Legal">.*?</nav>', lambda m: legal_column(lang, prefix), html, count=1, flags=re.S)

def relink(html, prefix):
    """Point relative links and assets of a page living in a language folder back to the root."""
    if not prefix:
        return html
    return re.sub(r'(href|src)="(?!https?:|mailto:|#|/|data:)([^"]+)"', lambda m: f'{m.group(1)}="{prefix}{m.group(2)}"', html)

def lang_menu(html, page, lang, prefix):
    def link(l):
        exists = page in L.get(l, {})
        if l == "en":
            href = prefix + page + ".html"
        elif exists:
            href = ("" if l == lang else prefix + l + "/") + page + ".html"
        else:
            return f'<li><a href="{prefix}{l}/" lang="{l}" data-soon>{NAMES[l]}</a></li>'
        cur = ' aria-current="true"' if l == lang else ""
        return f'<li><a href="{href}"{cur} lang="{l}">{NAMES[l]}</a></li>'
    items = "\n            ".join(link(l) for l in LANGS)
    html = re.sub(r'(<ul class="lang__list" id="lang-list" hidden>).*?(</ul>)', lambda m: m.group(1) + "\n            " + items + "\n          " + m.group(2), html, count=1, flags=re.S)
    html = re.sub(r'(<ul class="drawer__langs">).*?(</ul>)', lambda m: m.group(1) + "\n        " + items.replace("            ", "        ") + "\n      " + m.group(2), html, count=1, flags=re.S)
    html = re.sub(r'(<ul class="footer__langs" aria-label="Languages">).*?(</ul>)', lambda m: m.group(1) + "\n        " + items.replace("            ", "        ") + "\n      " + m.group(2), html, count=1, flags=re.S)
    html = html.replace('<button class="lang__btn" type="button" aria-expanded="false" aria-controls="lang-list" data-lang-btn>\n            EN', f'<button class="lang__btn" type="button" aria-expanded="false" aria-controls="lang-list" data-lang-btn>\n            {lang.upper()}')
    return html

frame = open("privacy.html", encoding="utf-8").read()
built = []
for lang in LANGS:
    for page in PAGES:
        if page not in L[lang]:
            continue
        title, eyebrow, lead, body = L[lang][page]
        prefix = "" if lang == "en" else "../"
        note = f'<p class="legal-note">{NOTE[lang]}</p>' if lang in NOTE else ""
        main = (f'  <main id="main" tabindex="-1">\n    <section class="section comments-hero legal">\n      <p class="eyebrow" lang="{"fr" if lang == "en" else "en"}">{eyebrow}</p>\n'
                f'      <h1 class="page-title">{title}</h1>\n      <p class="lead">{lead}</p>\n    </section>\n'
                f'    <section class="section legal__body">\n{note}\n{body}\n<p class="legal-updated">{LAST[lang]}: {UPDATED[lang]}</p>\n    </section>\n  </main>')
        h = re.sub(r'  <main id="main" tabindex="-1">.*?</main>', lambda m: main, frame, count=1, flags=re.S)
        h = re.sub(r'<html lang="[^"]*"', f'<html lang="{lang}"', h, count=1)
        h = re.sub(r'<title>.*?</title>', f'<title>{title} | WorthPick</title>', h, count=1)
        h = re.sub(r'<meta name="description" content="[^"]*">', f'<meta name="description" content="{lead}">', h, count=1)
        url = BASE + ("" if lang == "en" else lang + "/") + page + ".html"
        h = re.sub(r'<link rel="canonical" href="[^"]*">', f'<link rel="canonical" href="{url}">', h, count=1)
        h = re.sub(r'\s*<link rel="alternate" hreflang="[^"]*" href="[^"]*">', "", h)
        alts = "".join(f'\n  <link rel="alternate" hreflang="{l}" href="{BASE + ("" if l == "en" else l + "/") + page + ".html"}">' for l in LANGS if page in L[l])
        alts += f'\n  <link rel="alternate" hreflang="x-default" href="{BASE + page + ".html"}">'
        h = h.replace(f'<link rel="canonical" href="{url}">', f'<link rel="canonical" href="{url}">' + alts, 1)
        h = relink(h, prefix)
        h = lang_menu(h, page, lang, prefix)
        h = set_legal_column(h, lang, prefix)
        out = (lang + "/" if lang != "en" else "") + page + ".html"
        os.makedirs(os.path.dirname(out) or ".", exist_ok=True)
        open(out, "w", encoding="utf-8").write(h)
        built.append(out)

# Refresh the Legal footer column on every other page at the root
for fn in glob.glob("*.html"):
    if fn in built or fn == "404.html":
        continue
    s = open(fn, encoding="utf-8").read()
    open(fn, "w", encoding="utf-8").write(set_legal_column(s, "en", ""))
s = open("404.html", encoding="utf-8").read()
col = legal_column("en", "").replace('href="', 'href="/')
open("404.html", "w", encoding="utf-8").write(re.sub(r'<nav class="footer__col" aria-label="Legal">.*?</nav>', lambda m: col, s, count=1, flags=re.S))
print("built", len(built), "pages:", ", ".join(built))
