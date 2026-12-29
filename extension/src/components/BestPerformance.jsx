import { refreshIntervalBestPerformance } from '../constants'
import { useNewScoreIds } from '../hooks/useNewScoreIds'
import useProgressCycle from '../hooks/useProgressCycle'
import { useResource } from '../hooks/useResource'
import { fetcher } from '../libs/fetcher'
import Loading from './Loading'
import ProgressBar from './ProgressBar'
import Score from './Score'
import { useState, useEffect } from 'react'
import UpdatedAt from './UpdatedAt'
import { FiArrowDown, FiClock } from 'react-icons/fi'

export default function BestPerformance({ config }) {
  const [updatedAt, setUpdatedAt] = useState(new Date())
  const [sortByRecent, setSortByRecent] = useState(false)
  const qs = new URLSearchParams(config)
  const { data: bestPerformance, isValidating, revalidate } = useResource(
    `v1/top_plays?${qs}`,
    fetcher, {
      refreshInterval: refreshIntervalBestPerformance,
    }
  )
  const { cycleStart, durationMs } = useProgressCycle(60 * 20, revalidate)
  const newIds = useNewScoreIds(bestPerformance)

  useEffect(() => {
    setUpdatedAt(new Date())
  }, [bestPerformance])

  const sortedScores = bestPerformance
    ? [...bestPerformance].sort((a, b) =>
        sortByRecent
          ? new Date(b.created_at) - new Date(a.created_at)
          : b.pp - a.pp
      )
    : []

  return (
    <div className="flex flex-col gap-y-2 pt-6 pb-4 px-4">
      <button
        type="button"
        className="sort-toggle"
        onClick={() => setSortByRecent(!sortByRecent)}
        aria-label={`Currently sorted by ${sortByRecent ? 'recent' : 'PP'}. Click to sort by ${sortByRecent ? 'PP' : 'recent'}.`}
      >
        {sortByRecent ? <FiArrowDown className="h-4 w-4" /> : <FiClock className="h-4 w-4" />}
        {sortByRecent ? 'Sort by PP' : 'Sort by Recent'}
      </button>

      <ProgressBar cycleStart={cycleStart} durationMs={durationMs} />

      {isValidating && (
        <Loading />
      )}

      {sortedScores.length === 0 && !isValidating && (
        <div className="empty-state">
          <svg className="empty-state-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
            <circle cx="12" cy="12" r="10" />
            <path d="M8 12h8M12 8v8" strokeLinecap="round" />
          </svg>
          <p>Play the game! Your top scores will appear here.</p>
        </div>
      )}

      {sortedScores.map(performance => (
        <Score key={`bestPerformance:${performance.id}`} score={performance} entering={newIds.has(performance.id)} />
      ))}

      <UpdatedAt date={updatedAt} />
    </div>
  )
}
