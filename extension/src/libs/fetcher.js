const baseURL = import.meta.env.DEV
  ? 'http://localhost:3000/'
  : 'https://pippitrack-twitch.reverie.moe/'

export const fetcher = (url) =>
  fetch(baseURL + url).then((res) => {
    if (!res.ok) throw new Error(`HTTP ${res.status} on ${url}`)
    return res.json()
  })
