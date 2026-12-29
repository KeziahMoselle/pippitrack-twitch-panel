import { useCallback, useEffect, useRef, useState } from 'react'

const ERROR_RETRY_DELAY = 5000

export function useResource(key, fetcher, { refreshInterval } = {}) {
  const [data, setData] = useState(undefined)
  const [isValidating, setIsValidating] = useState(true)
  const fetcherRef = useRef(fetcher)
  fetcherRef.current = fetcher
  const inFlightRef = useRef(null)
  const retryTimerRef = useRef(null)
  const disposedRef = useRef(false)

  const revalidate = useCallback(() => {
    if (!key) return Promise.resolve()
    clearTimeout(retryTimerRef.current)
    if (inFlightRef.current) return inFlightRef.current

    setIsValidating(true)
    const promise = fetcherRef.current(key)
      .then((result) => {
        setData(result)
        clearTimeout(retryTimerRef.current)
      })
      .catch((error) => {
        console.error(`[useResource] Fetch failed for "${key}":`, error)
        if (!disposedRef.current) {
          retryTimerRef.current = setTimeout(revalidate, ERROR_RETRY_DELAY)
        }
      })
      .finally(() => {
        inFlightRef.current = null
        setIsValidating(false)
      })
    inFlightRef.current = promise
    return promise
  }, [key])

  useEffect(() => {
    disposedRef.current = false
    setData(undefined)
    revalidate()

    if (!refreshInterval) {
      return () => {
        disposedRef.current = true
        clearTimeout(retryTimerRef.current)
      }
    }
    const interval = setInterval(() => {
      if (document.hidden) return
      revalidate()
    }, refreshInterval)
    return () => {
      disposedRef.current = true
      clearInterval(interval)
      clearTimeout(retryTimerRef.current)
    }
  }, [revalidate, refreshInterval])

  return { data, isValidating, revalidate }
}
