# Reelboard

A discovery dashboard for trending anime, movies, and series — with ratings, genre charts, and a personal watchlist.

## Data sources

- **Anime** — [Jikan API](https://docs.api.jikan.moe/) (unofficial MyAnimeList API). Free, no API key required.
- **Movies & Series** — [TMDB API](https://www.themoviedb.org/documentation/api). Free, requires a personal API key.

## Getting a free TMDB API key

1. Create a free account at [themoviedb.org](https://www.themoviedb.org/signup)
2. Go to **Settings → API** → request an API key (choose "Developer", fill in basic info)
3. Copy the **API Key (v3 auth)** value
4. Paste it into the app's Settings panel when running it (stored only in your browser session)

## Run locally

```bash
npm install
npm run dev
```

Open the URL shown in the terminal (usually `http://localhost:5173`).

## Build for production

```bash
npm run build
```

This outputs a static site into the `dist/` folder.

## Deploy for free

### Option A: Vercel
1. Push this project to a GitHub repository
2. Go to [vercel.com](https://vercel.com), sign in with GitHub
3. Click "New Project", select your repo
4. Vercel auto-detects Vite — click Deploy

### Option B: Netlify
1. Push this project to GitHub
2. Go to [netlify.com](https://netlify.com), sign in with GitHub
3. "Add new site" → "Import an existing project" → select your repo
4. Build command: `npm run build`, publish directory: `dist`
5. Deploy

### Option C: GitHub Pages
1. Push to GitHub
2. Add `base: '/your-repo-name/'` to `vite.config.js`
3. Run `npm run build`, then deploy the `dist/` folder using a tool like `gh-pages`

## Notes

- The TMDB key is entered by each visitor in their browser and is never sent anywhere except directly to TMDB's API. It is not stored on any server.
- This product uses the TMDB API but is not endorsed or certified by TMDB.
- Anime data is provided by Jikan, an unofficial MyAnimeList API — be mindful of their rate limits (about 3 requests/second).
