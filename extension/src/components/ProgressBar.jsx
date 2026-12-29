import { useEffect, useRef } from 'react'

export default function ProgressBar({ cycleStart, durationMs }) {
  const fillRef = useRef(null)

  useEffect(() => {
    const fill = fillRef.current
    if (!fill) return

    const reduceQuery = window.matchMedia('(prefers-reduced-motion: reduce)')
    let reduced = reduceQuery.matches
    const onReduceChange = (e) => { reduced = e.matches }
    reduceQuery.addEventListener('change', onReduceChange)

    let raf
    let lastWrite = 0
    const tick = () => {
      const now = Date.now()
      const progress = Math.min(Math.max((now - cycleStart) / durationMs, 0), 1)
      if (!reduced || now - lastWrite >= 1000 || progress >= 1) {
        fill.style.transform = `scaleX(${progress})`
        lastWrite = now
      }
      if (progress < 1) {
        raf = requestAnimationFrame(tick)
      }
    }
    raf = requestAnimationFrame(tick)

    return () => {
      cancelAnimationFrame(raf)
      reduceQuery.removeEventListener('change', onReduceChange)
    }
  }, [cycleStart, durationMs])

  return (
    <div className="progress-track" aria-hidden="true">
      <div ref={fillRef} className="progress-fill" />
    </div>
  )
}
