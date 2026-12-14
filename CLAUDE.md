# Campus 54 website

The landing page for Campus 54, a free, fully virtual global AI summit by NSK AI (28–30 January 2027). It lives at campus54.nskai.org on Cloudflare Pages (project `campus54` in the NSK AI Cloudflare account, also at campus54.pages.dev; GitHub repo nskai-edtech/campus54). Moved from Vercel in November 2026.

## Files
- `index.html` — the whole page. All English text is written here.
- `i18n.js` — French text. Every `data-i18n="key"` in index.html has a matching `"key"` here.
- `config.js` — the three application form links (English, French, Arabic), the sponsor form link (`sponsorForm`), the call for communities form (`communityForm`) and the countdown date. Change links here, nowhere else.
- `app.js` — language switch (EN/FR, remembered in the browser, also `?lang=fr` in the URL), form links and countdown.
- `styles.css` — all styles. The look is a retro arcade: Argentum Sans headings (in `assets/fonts`), Press Start 2P labels, Urbanist body text, red `#E00000`, black `#0A0A12`, yellow `#FFC400`, thick black borders and hard block shadows.
- `assets/img` — NSK AI logo, pixel Saturn, pixel robot and role sprites.

## Rules
- Plain HTML, CSS and JS. No framework and no build step, so it can be uploaded to any host as it is.
- Any new text on the page needs a `data-i18n` key in index.html and a French line in i18n.js. Run the key check below after editing.
- Write "Campus 54" with "by NSK AI" next to it where the brand appears, smaller.
- Contact for speakers, partners and sponsors: campus54@nskai.org.
- No placeholder text, no invented numbers, no photos of real people.
- The page must work on a phone (390px wide): check the sticky apply bar, the language switch and that nothing overlaps.
- Respect `prefers-reduced-motion` for any new animation.

## Deploy (Cloudflare Pages, no Git integration)
Deploy only the public files, so CLAUDE.md, README.md and functions/ are not uploaded as pages. From the repo root (functions/ is picked up from there):
```
S=$(mktemp -d) && git ls-files | grep -v -e '^functions/' -e '^db/' -e '^scripts/' -e '^.gitignore$' -e '^wrangler.toml$' -e '^CLAUDE.md$' -e '^README.md$' | tar -cf - -T - | tar -xf - -C "$S"
env -u CLOUDFLARE_API_TOKEN npx wrangler pages deploy "$S" --project-name campus54 --branch main
```
The CLOUDFLARE_API_TOKEN in the shell cannot use Pages, so unset it and use the `wrangler login` session. Uploads sometimes fail with "fetch failed": just retry.

## Registration (/register)
- Page in `register/`; `functions/api/register.js` saves to the D1 database (binding `DB`, table in `db/schema.sql`) and emails a confirmation through Amazon SES (`functions/_ses.js`, text in `functions/_confirm.js`).
- Secrets on the Pages project: `AWS_ACCESS_KEY_ID`, `AWS_SECRET_ACCESS_KEY`, `ADMIN_TOKEN`; `AWS_REGION` and `MAIL_FROM` are in `wrangler.toml`; optional `TURNSTILE_SECRET`.
- The "I'll be attending" card is drawn in the browser by `register/card.js` over the images in `assets/cards/`, made by `python scripts/cards.py`.
- Social and WhatsApp links are repeated in `functions/_confirm.js`, `register/index.html` and `config.js`.
- `/api/admin` (password = `ADMIN_TOKEN`): GET downloads the CSV, POST sends up to 20 unsent confirmations.

## Checks
- Local preview with the API: `npx wrangler pages dev .` (needs a `.dev.vars` file with the two Upstash keys for the ranking).
- Preview: `python -m http.server 8000`, then open http://localhost:8000 and http://localhost:8000/?lang=fr
- Missing French keys:
  `python -c "import re;h=open('index.html').read();j=open('i18n.js').read();k=set(re.findall(r'data-i18n=\"([^\"]+)\"',h));f=set(re.findall(r'^\s*\"([^\"]+)\":',j,re.M));print(sorted(k-f) or 'all translated')"`

## Possible next steps
- Arabic version of the page: add an `ar` block in i18n.js, add an AR button, and set `dir="rtl"` on `<html>` when Arabic is on.
- Partner and sponsor logo rows once partners have agreed.

## Rock Run (the game at /play)
- `play/` is the game: `index.html`, `game.js` (all game logic, EN/FR text inside), `play.css`, `sw.js` (offline support, controls /play/ only), `manifest.webmanifest`.
- `functions/api/score.js` saves a score, `functions/api/leaderboard.js` returns the top 50 players. They are Cloudflare Pages Functions and use Upstash Redis through `functions/_redis.js` (keys start with `c54:`). The Pages project has `UPSTASH_REDIS_REST_URL` and `UPSTASH_REDIS_REST_TOKEN` set as secrets. Without them the game still plays and says the ranking is unavailable.
- Names are unique: the first player to use a name owns it (`c54:name:<lowercased name>` holds their player id), and anyone else gets a 409 and is asked for another. Renaming frees the old name. Limits: 20 scores per minute per IP, scores above 2000 points per second played are refused, names are cleaned.
- Offline: scores are kept in the browser (`c54-pending`) and sent when the device is online again.
- After changing any game file, bump `VERSION` in `play/sw.js`, or returning players keep the old copy.
- To remove a bad name: in Upstash, delete its id from the `c54:players` sorted set, and delete `c54:player:<id>` and `c54:name:<lowercased name>`.
