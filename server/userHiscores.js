const fastify = require('fastify')
const redis = require('./redis')

const EX = 60 * 60

const MODE_MAP = { osu: 0, taiko: 1, fruits: 2, mania: 3 }

async function userHiscores(request, reply) {
  if (process.env.NODE_ENV !== 'development') {
    if (!request.headers.origin === 'https://www.twitch.tv') {
      return console.warn(`[api] origin "${request.headers.origin}" not allowed.`)
    }
  }

  try {
    const { id, mode = 'osu' } = request.query
    const osutrackMode = MODE_MAP[mode] ?? 0

    const key = `userHiscores:${id}:${mode}`

    const cached = await redis.get(key)
    if (cached) {
      return JSON.parse(cached)
    }

    const url = `https://osutrack-api.ameo.dev/hiscores?user=${id}&mode=${osutrackMode}`
    const response = await fetch(url)

    if (!response.ok) {
      throw new Error(`osutrack API returned ${response.status}`)
    }

    const data = await response.json()

    console.log(`[${key}]: Fetched ${Array.isArray(data) ? data.length : 0} data points.`)

    redis.set(key, JSON.stringify(data), 'EX', EX)

    return data
  } catch (error) {
    console.log(error)
    return {
      message: error.message
    }
  }
}

module.exports = userHiscores
