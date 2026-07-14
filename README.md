# Dave's Bookstore

A React + Tailwind bookstore site with a built-in admin CMS (books, images,
homepage sections, reviews, backup/restore).

## Run it locally

```
npm install
npm run dev
```

## Deploy to Netlify

**Easiest way (no Git required):**
1. Run `npm install` then `npm run build` — this creates a `dist` folder.
2. Go to [app.netlify.com/drop](https://app.netlify.com/drop) and drag the
   `dist` folder in. That's it, you get a live URL.

**Git-based way (auto-redeploys on every push):**
1. Push this folder to a GitHub repo.
2. In Netlify: "Add new site" → "Import an existing project" → pick the repo.
3. Build command: `npm run build`, publish directory: `dist` (already set in
   `netlify.toml`, Netlify should detect it automatically).

## Admin access

Go to your site and click "Admin" in the footer. Starting password is
`davesbooks` — change it immediately under Settings once you're in.

## Important things to know

- **Data lives in the browser, not a shared server.** This version stores
  books, reviews, and cover images in `localStorage` on whichever device you
  use to make changes. That means edits you make in admin on your laptop
  won't automatically show up for a visitor on their phone — each browser
  has its own copy. For a real store where your changes show up for every
  customer, you'll eventually want a real backend (Firebase, Supabase, etc).
  The code is organized so that's a contained change: every read/write goes
  through the functions at the top of `src/App.jsx` (`loadBooks`,
  `saveBooks`, `loadCover`, and so on) — swap what's inside those, and
  nothing else in the app needs to change.
- **The admin password is a deterrent, not real security.** There's no
  server here, so a technically determined visitor could bypass it. Don't
  store real customer or payment data in this version.
- **Checkout is a working demo**, not a real payment processor. No card
  data is transmitted or charged.
- **Cover images** are resized in the browser before saving, but
  `localStorage` still has a total size limit (a few MB per browser) — fine
  for a modest catalog, but very large catalogs with lots of cover photos
  may eventually hit that ceiling. The backup/restore feature exports
  everything to a JSON file so you always have a copy outside the browser.
