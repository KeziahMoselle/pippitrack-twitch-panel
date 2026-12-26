const fastify = require('fastify')
const { v2, auth } = require('osu-api-extended')
const countRequests = require('./libs/countRequests')
const redis = require('./redis')

// Cache expires in 20 minutes
const EX = 60 * 20

/**
 * Send top plays
 *
 * @param {fastify.FastifyRequest} request
 * @param {fastify.FastifyReply} reply
 * @return {*}
 */
async function topPlays(request, reply) {
  if (process.env.NODE_ENV !== 'development') {
    if (!request.headers.origin === 'https://www.twitch.tv') {
      return console.warn(`[api] origin "${request.headers.origin}" not allowed.`)
    }
  }

  try {
    const { id, mode = 'osu', best_limit = 15 } = request.query

    const key = `topPlays:${id}:${mode}:${best_limit}`

    const cached = await redis.get(key)

    if (cached) {
      return JSON.parse(cached)
    }

    if (!auth.cache.v2) {
      await auth.login({
        type: 'v2',
        client_id: process.env.OSU_CLIENT_ID,
        client_secret: process.env.OSU_CLIENT_SECRET,
      })
      console.log('[osu!oauth] Logged in')
    }

    countRequests()
    const response = await v2.scores.list({
      type: 'user_best',
      user_id: Number(id),
      mode: mode,
      limit: Number(best_limit),
    })

    console.log(`[${key}]: Fetched ${response.length} scores. (${response?.[0]?.user?.username})`)

    redis.set(key, JSON.stringify(response), 'EX', EX)

    return response
  } catch (error) {
    console.log(error)
    return {
      message: error.message
    }
  }
}

module.exports = topPlays