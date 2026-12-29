const fastify = require('fastify')
const { v2, auth } = require('osu-api-extended')
const countRequests = require('./libs/countRequests')
const redis = require('./redis')

const EX = 60 * 5

async function userProfile(request, reply) {
  if (process.env.NODE_ENV !== 'development') {
    if (!request.headers.origin === 'https://www.twitch.tv') {
      return console.warn(`[api] origin "${request.headers.origin}" not allowed.`)
    }
  }

  try {
    const { id, mode = 'osu' } = request.query

    const key = `userProfile:${id}:${mode}`

    const cached = await redis.get(key)

    if (cached) {
      return JSON.parse(cached)
    }

    const isLoggedIn = await auth.isLogin()
    if (!isLoggedIn) {
      await auth.login(process.env.OSU_CLIENT_ID, process.env.OSU_CLIENT_SECRET)
      console.log('[osu!oauth] Logged in')
    }

    countRequests()
    const response = await v2.user.get(id, mode)

    console.log(`[${key}]: Fetched profile. (${response?.username})`)

    redis.set(key, JSON.stringify(response), 'EX', EX)

    return response
  } catch (error) {
    console.log(error)
    return {
      message: error.message
    }
  }
}

module.exports = userProfile
