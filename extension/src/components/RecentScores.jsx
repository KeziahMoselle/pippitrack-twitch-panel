import { useResource } from '../hooks/useResource'
import { useNewScoreIds } from '../hooks/useNewScoreIds'
import useProgressCycle from '../hooks/useProgressCycle'
import { fetcher } from '../libs/fetcher'
import Loading from './Loading'
import ProgressBar from './ProgressBar'
import Score from './Score'
import { useState, useEffect } from 'react'
import UpdatedAt from './UpdatedAt'

export default function RecentScores({ config }) {
  const qs = new URLSearchParams(config)
  const [updatedAt, setUpdatedAt] = useState(new Date())
  const { data: scores, isValidating, revalidate } = useResource(
    `v1/recent_scores?${qs}`,
    fetcher
  )
  const { cycleStart, durationMs } = useProgressCycle(30, revalidate)
  const newIds = useNewScoreIds(scores)

  useEffect(() => {
    setUpdatedAt(new Date())
  }, [scores])

  return (
    <div className="flex flex-col gap-y-2">
      <ProgressBar cycleStart={cycleStart} durationMs={durationMs} />

      {isValidating && (
        <Loading />
      )}

      {scores?.length === 0 && !isValidating && (
        <div className="empty-state">
          <svg className="empty-state-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
            <circle cx="12" cy="12" r="10" />
            <polyline points="12 6 12 12 16 14" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
          <p>No recent scores yet. The streamer needs to play a map. Check back in 30 seconds.</p>
        </div>
      )}

      {scores?.length > 0 && scores.map(score => (
        <Score key={`recentScores:${score.id}`} score={score} entering={newIds.has(score.id)} />
      ))}

      <UpdatedAt date={updatedAt} />
    </div>
  )
}
