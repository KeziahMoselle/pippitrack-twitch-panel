import { useEffect, useRef, useState } from 'react'

const ENTER_CLEAR_MS = 400

export function useNewScoreIds(scores) {
  const previousIdsRef = useRef(new Set())
  const timerRef = useRef(null)
  const [newIds, setNewIds] = useState(() => new Set())

  useEffect(() => {
    if (!scores) return

    const previousIds = previousIdsRef.current
    const freshIds = scores
      .filter((score) => !previousIds.has(score.id))
      .map((score) => score.id)
    previousIdsRef.current = new Set(scores.map((score) => score.id))

    if (freshIds.length === 0) return

    setNewIds(new Set(freshIds))
    clearTimeout(timerRef.current)
    timerRef.current = setTimeout(() => setNewIds(new Set()), ENTER_CLEAR_MS)
  }, [scores])

  useEffect(() => () => clearTimeout(timerRef.current), [])

  return newIds
}
