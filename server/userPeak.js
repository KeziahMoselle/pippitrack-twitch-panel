const fastify = require('fastify')
const redis = require('./redis')

const EX = 60 * 60 * 6

const MODE_MAP = { osu: 0, taiko: 1, fruits: 2, mania: 3 }

async function userPeak(request, reply) {
  if (process.env.NODE_ENV !== 'development') {
    if (!request.headers.origin === 'https://www.twitch.tv') {
      return console.warn(`[api] origin "${request.headers.origin}" not allowed.`)
    }
  }

  try {
    const { id, mode = 'osu' } = request.query
    const osutrackMode = MODE_MAP[mode] ?? 0

    const key = `userPeak:${id}:${mode}`

    const cached = await redis.get(key)
    if (cached) {
      return JSON.parse(cached)
    }

    const url = `https://osutrack-api.ameo.dev/peak?user=${id}&mode=${osutrackMode}`
    const response = await fetch(url)

    if (!response.ok) {
      throw new Error(`osutrack API returned ${response.status}`)
    }

    const data = await response.json()
    const peak = Array.isArray(data) ? data[0] : data

    console.log(`[${key}]: Fetched peak. (rank: ${peak?.best_global_rank})`)

    redis.set(key, JSON.stringify(peak), 'EX', EX)

    return peak
  } catch (error) {
    console.log(error)
    return {
      message: error.message
    }
  }
}

module.exports = userPeak
