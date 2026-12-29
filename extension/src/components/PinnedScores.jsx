import { useResource } from '../hooks/useResource'
import { useNewScoreIds } from '../hooks/useNewScoreIds'
import { fetcher } from '../libs/fetcher'
import Loading from './Loading'
import Score from './Score'
import UpdatedAt from './UpdatedAt'
import { useEffect, useState } from 'react'

export default function PinnedScores({ config }) {
  const [updatedAt, setUpdatedAt] = useState(new Date())
  const qs = new URLSearchParams(config)
  const { data: pinnedScores, isValidating } = useResource(
    `v1/pinned_scores?${qs}`,
    fetcher
  )
  const newIds = useNewScoreIds(pinnedScores)

  useEffect(() => {
    setUpdatedAt(new Date())
  }, [pinnedScores])

  return (
    <div className="flex flex-col gap-y-2">
      {isValidating && (
        <Loading />
      )}

      {pinnedScores?.length === 0 && !isValidating && (
        <div className="empty-state">
          <svg className="empty-state-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
            <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
          <p>No pinned scores yet. Pin your favorite plays to see them here.</p>
        </div>
      )}

      {pinnedScores?.length > 0 && pinnedScores.map(score => (
        <Score key={`pinnedScores:${score.id}`} score={score} entering={newIds.has(score.id)} />
      ))}

      <UpdatedAt date={updatedAt} />
    </div>
  )
}
