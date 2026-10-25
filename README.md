# BRK. Edits

Concept website for BRK. Edits, a South Wales sports design studio, with a "Behind BRK" page on designer and flag footballer Matt Bourke.

Plain static HTML and CSS, no build step.

- `index.html`: studio home page (work, services, inquiry form at `#inquire-design` / `#inquire-partner`)
- `behind-brk.html`: Matt's player profile, tournament log, YouTube and partnerships
- `style.css`: shared theme
- `inbox.html`: private inquiry inbox
- `api/`: Vercel functions for saving and reading inquiries
- `img/`: project covers (Behance), personal photos (Instagram) and YouTube thumbnails

Run locally with any static server, for example `python -m http.server`.

## Inquiries

The form posts to `api/inquiry.js`, which saves each inquiry in Upstash Redis. Read them at `/inbox.html` (password protected, via `api/inbox.js`).

Environment variables in Vercel:

- `UPSTASH_REDIS_REST_URL` and `UPSTASH_REDIS_REST_TOKEN` (or the `KV_REST_API_URL` / `KV_REST_API_TOKEN` pair): set automatically when an Upstash Redis database is connected to the project
- `INBOX_PASSWORD`: the password for the inbox page

If the API can't be reached, the form falls back to a message the visitor can copy into an Instagram DM.
