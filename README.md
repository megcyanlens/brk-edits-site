# BRK. Edits

Website for BRK. Edits, a South Wales sports design studio, with a "Behind BRK" page on designer and flag footballer Matt Bourke.

Plain static HTML and CSS, no build step.

- `index.html`: studio home page (work, services, inquiry form at `#inquire-design` / `#inquire-partner`)
- `behind-brk.html`: Matt's player profile, tournament log, YouTube and partnerships
- `style.css`: shared theme
- `inbox.html`: private inquiry inbox
- `images.html`: private page for swapping site images without touching code
- `api/`: Vercel functions for saving and reading inquiries
- `img/`: project covers (Behance), personal photos (Instagram) and YouTube thumbnails

Run locally with any static server, for example `python -m http.server`.

## Inquiries

The form posts to `api/inquiry.js`, which saves each inquiry in Upstash Redis. Read them at `/inbox.html` (password protected, via `api/inbox.js`).

Environment variables in Vercel:

- `UPSTASH_REDIS_REST_URL` and `UPSTASH_REDIS_REST_TOKEN` (or the `KV_REST_API_URL` / `KV_REST_API_TOKEN` pair): set automatically when an Upstash Redis database is connected to the project
- `INBOX_PASSWORD`: the password for the inbox page

If the API can't be reached, the form falls back to a message the visitor can copy into an Instagram DM.

## Site images

Matt can replace any work cover or photo at `/images.html` (same password as the inbox). Uploads are resized in the browser, stored in the same Upstash Redis database, and served by `api/img.js`. The pages load images as `api/img?s=<slot>`; when no upload exists for a slot, that redirects to the original file in `img/`, and "Restore original" deletes the upload. Slots are listed in `api/_slots.js`, so add an entry there when a new image goes on the site. New uploads show on the site within about a minute (CDN cache).
