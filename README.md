# Song UI

A Vite + React frontend for the Song API. The app reads songs from:

`GET https://song-api-yhhn.onrender.com/delacruz/songs`

## Local development

1. Install dependencies with `npm install`.
2. Start the dev server with `npm run dev`.
3. Set `VITE_API_BASE_URL` if you want to point at another backend.

Example:

```bash
VITE_API_BASE_URL=https://song-api-yhhn.onrender.com npm run dev
```

## Render deployment

Use a static site on Render with:

- Build command: `npm run build`
- Publish directory: `dist`
- Environment variable: `VITE_API_BASE_URL=https://song-api-yhhn.onrender.com`

