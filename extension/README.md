# PippiTrack Twitch extension — frontend

React 17 + [Vite](https://vitejs.dev/) single-page app. Tailwind CSS via PostCSS.

## Scripts

- `npm start` — dev server on [http://localhost:8080](http://localhost:8080)
- `npm run build` — production build into `build/`
- `npm run preview` — preview the production build locally

## Configuration

- In development (`npm start`), the app uses a mock broadcaster config
  (osu! user `5914915`) and fetches scores from the local backend at
  `http://localhost:3000/` (see `src/libs/fetcher.js` and `src/libs/getConfig.js`).
- In production builds, it reads the broadcaster config from the Twitch
  extension API and fetches from `https://pippitrack-twitch.reverie.moe/`.

`public/config.html` + `public/config.js` are the Twitch extension
configuration page; they are copied verbatim into the build output.
