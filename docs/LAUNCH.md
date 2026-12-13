# WorthPick: launch and security steps

Everything in the code is done. These steps need your accounts, so only you can do them.
Tick them in order. Time needed: about 2 hours in total.

## 1. GitHub (hosting) — 20 min
1. Create the GitHub account (or use yours) and **switch on two-factor login** (Settings > Password and authentication).
2. Create a repository named `worthpick`, upload this whole folder (keep the hidden `.github`, `.well-known` and `.nojekyll`).
3. Settings > Pages: Source = "Deploy from a branch", branch `main`, folder `/ (root)`.
4. Settings > Branches > Add rule for `main`: require a pull request or at least "Do not allow force pushes" and "Do not allow deletions".
5. Settings > Code security: switch on **Dependabot alerts**, **Dependabot security updates** and **Secret scanning / Push protection**.
6. Open the Actions tab once and allow workflows. "Site checks" runs on every change and every Monday (secrets, links, alt text, budget).
7. Rollback: every change is a commit. To undo a bad update, open the commit and click "Revert".

## 2. Domain and HTTPS — 30 min
1. Domain bought at OVH: theworthpick.com (done). Check your e-mail: OVH asks you to confirm your contact details within 15 days, or the domain can be suspended.
2. Create a free Cloudflare account, add the domain, and change the nameservers at OVH to Cloudflare's.
3. In Cloudflare DNS add: `CNAME www -> <your-github-name>.github.io` (proxied) and redirect the bare domain to www.
4. In GitHub Settings > Pages, enter `www.theworthpick.com` as custom domain and tick **Enforce HTTPS**.
5. Cloudflare SSL/TLS: mode **Full (strict)**, "Always use HTTPS" on, HSTS on (after everything works).

## 3. Security headers (GitHub Pages cannot send them) — 10 min
Cloudflare > Rules > Transform Rules > Modify Response Header > "All incoming requests", **Set static**:

| Header | Value |
| --- | --- |
| Strict-Transport-Security | max-age=31536000; includeSubDomains |
| X-Content-Type-Options | nosniff |
| X-Frame-Options | DENY |
| Referrer-Policy | strict-origin-when-cross-origin |
| Permissions-Policy | camera=(), microphone=(), geolocation=(), payment=(), usb=() |
| Cross-Origin-Opener-Policy | same-origin |
| Content-Security-Policy | frame-ancestors 'none' |

(The same list is in `_headers`.) The rest of the security policy is already inside every page.
Cache Rules: cache `/assets/*` for 1 year (file names carry a version number) and HTML for 10 minutes.
Check the result at securityheaders.com: target grade A.

## 4. Admin page (add products without code) — 10 min
1. `admin/config.yml` already points to your repository (Osiddique1/worthpick).
2. GitHub > Settings > Developer settings > Fine-grained tokens > new token: only the `worthpick` repository, permission **Contents: Read and write**, expiry 90 days.
3. Open `https://www.theworthpick.com/admin/`, choose "Sign in using access token", paste it. Never put the token in a file.
4. Test: open `/admin/` in a private window without signing in: you must see only the sign-in screen.
5. Each save edits `data/picks.json`; GitHub rebuilds `assets/js/picks.js` automatically (Actions > Build catalog).

## 5. Google — 20 min
1. Search Console: add the domain property, verify with the DNS record Google gives (add it in Cloudflare DNS).
2. Submit `https://www.theworthpick.com/sitemap.xml`.
3. Analytics decision: **recommended = no analytics or a cookieless tool** (no banner). If you choose Google Analytics,
   send me the Measurement ID: I switch on the consent banner (`assets/js/privacy.js`), update the security policy and the privacy/cookie pages.

## 6. Monitoring — 5 min
UptimeRobot (free): HTTP monitor on `https://www.theworthpick.com/` every 5 minutes, email alert to you.

## 7. Before going public
1. Fill every `<mark>` in the legal pages (`tools/legal_content.py`, then `python tools/build_legal.py` and `python tools/finalize.py`): SIRET, address or domiciliation, email retention, donation provider, affiliate programs.
2. Replace all sample picks (via /admin), remove the grey "Preview" bar in the pages.
3. Run `python tools/check_site.py` (must say no errors).
4. Run the Cloudflare security-audit skill once on the repository (ask me; it uses a lot of AI processing).
5. Lighthouse on phone settings: target 90+ everywhere (last run: 93–95 performance, 100 accessibility, best practices and SEO).
