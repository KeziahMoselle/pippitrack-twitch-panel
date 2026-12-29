const Redis = require('ioredis')

const redisUrl = process.env.REDIS_URL || (
  process.env.NODE_ENV !== 'production' ? 'redis://127.0.0.1:6379' : undefined
)

const redis = new Redis(redisUrl, {
  reconnectOnError() {
    return true
  }
})

redis.on('reconnecting', () => console.log('Reconnecting to Redis...'))
redis.on('ready', () => console.log('Connected to Redis!'))
redis.on('error', (error) => console.error(error))
redis.on('end', () => console.error('Disconnected from Redis!'))

module.exports = redis