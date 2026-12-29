import { useEffect, useRef, useState } from 'react'

export default function useProgressCycle(maxSeconds, callback) {
  const [cycleStart, setCycleStart] = useState(() => Date.now())
  const callbackRef = useRef(callback)
  callbackRef.current = callback

  useEffect(() => {
    const timer = setTimeout(() => {
      callbackRef.current()
      setCycleStart(Date.now())
    }, maxSeconds * 1000)
    return () => clearTimeout(timer)
  }, [maxSeconds, cycleStart])

  return { cycleStart, durationMs: maxSeconds * 1000 }
}
