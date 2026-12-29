const { request } = require('osu-api-extended/dist/utility/request.js')
const redis = require('../redis')

const EX = 60 * 60 * 24 * 90

function cacheKey(beatmapId, mods) {
  const sorted = [...(mods || [])].sort().join(',')
  return `moddedSR:${beatmapId}:${sorted || 'NM'}`
}

async function fetchModdedSR(beatmapId, mods, fallbackSR) {
  const key = cacheKey(beatmapId, mods)

  const cached = await redis.get(key)
  if (cached) {
    return Number(cached)
  }

  try {
    const result = await request(
      `https://osu.ppy.sh/api/v2/beatmaps/${beatmapId}/attributes`,
      {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Accept': 'application/json',
        },
        data: JSON.stringify({ mods: mods || [] }),
      }
    )

    const sr = result?.attributes?.star_rating
    if (typeof sr === 'number') {
      redis.set(key, sr, 'EX', EX)
      return sr
    }
  } catch (error) {
    console.error(`[moddedSR] Failed for beatmap ${beatmapId} mods [${mods}]:`, error.message)
  }

  if (typeof fallbackSR === 'number') {
    redis.set(key, fallbackSR, 'EX', EX)
    return fallbackSR
  }

  return null
}

async function enrichWithModdedSR(scores) {
  if (!Array.isArray(scores) || scores.length === 0) return scores

  const combos = new Map()

  for (const score of scores) {
    const beatmapId = score.beatmap?.id
    const mods = score.mods || []
    const fallbackSR = score.beatmap?.difficulty_rating
    if (!beatmapId) continue

    const key = cacheKey(beatmapId, mods)
    if (!combos.has(key)) {
      combos.set(key, { beatmapId, mods, fallbackSR })
    }
  }

  const results = new Map()
  await Promise.all(
    [...combos.entries()].map(async ([key, { beatmapId, mods, fallbackSR }]) => {
      const sr = await fetchModdedSR(beatmapId, mods, fallbackSR)
      results.set(key, sr)
    })
  )

  for (const score of scores) {
    const beatmapId = score.beatmap?.id
    if (!beatmapId) continue
    const key = cacheKey(beatmapId, score.mods || [])
    const sr = results.get(key)
    if (typeof sr === 'number') {
      score.modded_sr = sr
    }
  }

  return scores
}

module.exports = { enrichWithModdedSR, fetchModdedSR, cacheKey }
