import { refreshIntervalUserProfile, refreshIntervalUserPeak } from '../constants'
import { useResource } from '../hooks/useResource'
import { fetcher } from '../libs/fetcher'
import { rainbowIf727 } from '../libs/rainbow'
import Loading from './Loading'
import Sparkline from './Sparkline'
import OsutrackCredit from './OsutrackCredit'
import { useState, useEffect } from 'react'
import { FiExternalLink } from 'react-icons/fi'
import UpdatedAt from './UpdatedAt'

import XH from '../assets/XH.png'
import X from '../assets/X.png'
import SH from '../assets/SH.png'
import S from '../assets/S.png'
import A from '../assets/A.png'

const GRADE_ICONS = {
  ssh: XH,
  ss: X,
  sh: SH,
  s: S,
  a: A,
}

function flagEmoji(countryCode) {
  if (!countryCode) return ''
  return countryCode
    .toUpperCase()
    .replace(/./g, (char) => String.fromCodePoint(127397 + char.charCodeAt(0)))
}

function formatNumber(n) {
  if (n == null) return '—'
  return Math.round(n).toLocaleString('en-US')
}

function formatCompact(n) {
  if (n == null) return '—'
  if (n >= 1e9) return `${(n / 1e9).toFixed(1)}B`
  if (n >= 1e6) return `${(n / 1e6).toFixed(1)}M`
  if (n >= 1e3) return `${(n / 1e3).toFixed(1)}K`
  return String(n)
}

function formatPlayTime(seconds) {
  if (seconds == null) return '—'
  const days = Math.floor(seconds / 86400)
  const hours = Math.floor((seconds % 86400) / 3600)
  if (days > 0) return `${days}d ${hours}h`
  const minutes = Math.floor((seconds % 3600) / 60)
  return `${hours}h ${minutes}m`
}

export default function Profile({ config }) {
  const [updatedAt, setUpdatedAt] = useState(new Date())
  const qs = new URLSearchParams(config)
  const { data: user, isValidating } = useResource(
    `v1/user?${qs}`,
    fetcher,
    { refreshInterval: refreshIntervalUserProfile }
  )
  const { data: peak } = useResource(
    `v1/user/peak?${qs}`,
    fetcher,
    { refreshInterval: refreshIntervalUserPeak }
  )
  const { data: hiscores } = useResource(
    `v1/user/hiscores?${qs}`,
    fetcher,
    { refreshInterval: refreshIntervalUserPeak }
  )

  useEffect(() => {
    if (user) setUpdatedAt(new Date())
  }, [user])

  if (isValidating && !user) {
    return (
      <div className="flex flex-col gap-y-2 pt-6 pb-4 px-4">
        <Loading />
      </div>
    )
  }

  if (!user || user.message) {
    return (
      <div className="flex flex-col gap-y-2 pt-6 pb-4 px-4">
        <div className="empty-state">
          <p>Could not load profile. Check that the configured osu! user ID is correct.</p>
        </div>
      </div>
    )
  }

  const stats = user.statistics
  const grades = stats?.grade_counts

  const rankHistory = user.rank_history?.data
  const peakRankFromHistory = rankHistory?.length ? Math.min(...rankHistory) : null

  const allTimePeakRank = peak?.best_global_rank
  const allTimePeakAcc = peak?.best_accuracy
  const peakRankDate = peak?.best_rank_timestamp

  let ppGain7d = null
  if (Array.isArray(hiscores) && hiscores.length >= 2) {
    const getPp = (d) => d?.pp_raw ?? d?.pp ?? null
    const getTime = (d) => new Date(d?.timestamp ?? d?.date ?? 0).getTime()
    const sorted = [...hiscores].sort((a, b) => getTime(a) - getTime(b))
    const latest = sorted[sorted.length - 1]
    const latestTime = getTime(latest)
    const weekAgoTime = latestTime - 7 * 24 * 60 * 60 * 1000
    let weekAgo = null
    for (let i = sorted.length - 1; i >= 0; i--) {
      if (getTime(sorted[i]) <= weekAgoTime) {
        weekAgo = sorted[i]
        break
      }
    }
    const latestPp = getPp(latest)
    const weekAgoPp = getPp(weekAgo)
    if (weekAgo && latestPp != null && weekAgoPp != null) {
      ppGain7d = Math.round((Number(latestPp) - Number(weekAgoPp)) * 10) / 10
    }
  }

  return (
    <div className="profile">
      <div className="profile-hero">
        {user.cover_url && (
          <img className="profile-cover" src={user.cover_url} alt="" />
        )}
        <div className="profile-hero-overlay" />
        <a
          href={`https://osu.ppy.sh/users/${config.id}`}
          target="_blank"
          rel="noreferrer noopener"
          className="profile-hero-link"
          title="Open osu! profile"
        >
          <FiExternalLink size={14} />
        </a>
        <div className="profile-identity">
          <a
            href={`https://osu.ppy.sh/users/${config.id}`}
            target="_blank"
            rel="noreferrer noopener"
            title="Open osu! profile"
          >
            <img
              className="profile-avatar"
              src={user.avatar_url}
              alt={user.username}
            />
          </a>
          <div className="profile-identity-text">
            <span className="profile-username">{user.username}</span>
            {user.country && (
              <span className="profile-country">
                {flagEmoji(user.country.code)} {user.country.name}
              </span>
            )}
          </div>
        </div>
      </div>

      <div className="profile-body">
        <div className="profile-ranks">
          <div className="profile-rank">
            <span className={`profile-rank-value profile-rank-global ${rainbowIf727(formatNumber(stats?.global_rank))}`}>
              #{formatNumber(stats?.global_rank)}
            </span>
            <span className="profile-rank-label">Global</span>
          </div>
          <div className="profile-rank">
            <span className={`profile-rank-value ${rainbowIf727(formatNumber(stats?.country_rank))}`}>
              #{formatNumber(stats?.country_rank)}
            </span>
            <span className="profile-rank-label">Country</span>
          </div>
          {user.team?.flag_url && (
            <div className="profile-rank profile-rank-team">
              <a
                href={`https://osu.ppy.sh/teams/${user.team.id}`}
                target="_blank"
                rel="noreferrer noopener"
                className="profile-team-link"
                title={user.team.name}
              >
                <img
                  className="profile-team-flag"
                  src={user.team.flag_url}
                  alt={user.team.name}
                />
              </a>
              {user.team.short_name && (
                <span className="profile-rank-label">{user.team.short_name}</span>
              )}
            </div>
          )}
        </div>

        {rankHistory && rankHistory.length > 1 && (
          <div className="profile-sparkline-wrapper">
            <Sparkline data={rankHistory} width={296} height={28} />
            {peakRankFromHistory && (
              <span className="profile-sparkline-label">
                90d peak: <span className={rainbowIf727(formatNumber(peakRankFromHistory))}>#{formatNumber(peakRankFromHistory)}</span>
              </span>
            )}
          </div>
        )}

        <div className="profile-stats">
          <div className="profile-stat">
            <span className={`profile-stat-value profile-stat-pp ${rainbowIf727(formatNumber(stats?.pp))}`}>
              {formatNumber(stats?.pp)}
              {ppGain7d != null && ppGain7d !== 0 && (
                <span className={`profile-pp-gain ${ppGain7d > 0 ? 'positive' : 'negative'}`}>
                  {ppGain7d > 0 ? '+' : ''}{ppGain7d}
                </span>
              )}
            </span>
            <span className="profile-stat-label">
              pp {ppGain7d != null && ppGain7d !== 0 ? '(7d)' : ''}
              {ppGain7d != null && ppGain7d !== 0 && <OsutrackCredit />}
            </span>
          </div>
          <div className="profile-stat">
            <span className={`profile-stat-value ${rainbowIf727(stats?.hit_accuracy != null ? stats.hit_accuracy.toFixed(2) : '')}`}>
              {stats?.hit_accuracy != null ? `${stats.hit_accuracy.toFixed(2)}%` : '—'}
            </span>
            <span className="profile-stat-label">Accuracy</span>
          </div>
          <div className="profile-stat">
            <span className={`profile-stat-value ${rainbowIf727(formatCompact(stats?.play_count))}`}>
              {formatCompact(stats?.play_count)}
            </span>
            <span className="profile-stat-label">Plays</span>
          </div>
        </div>

        {stats?.level && (
          <div className="profile-level">
            <div className="profile-level-track">
              <div
                className="profile-level-fill"
                style={{ transform: `scaleX(${stats.level.progress / 100})` }}
              />
            </div>
            <span className={`profile-level-badge ${rainbowIf727(String(stats.level.current))}`}>
              {stats.level.current}
            </span>
          </div>
        )}

        {grades && (
          <div className="profile-grades">
            {['ssh', 'ss', 'sh', 's', 'a'].map((grade) => (
              <div key={grade} className="profile-grade" data-grade={grade}>
                <span className={`profile-grade-count ${rainbowIf727(formatNumber(grades[grade]))}`}>
                  {formatNumber(grades[grade])}
                </span>
                <img
                  className="profile-grade-icon"
                  src={GRADE_ICONS[grade]}
                  alt={grade.toUpperCase()}
                />
              </div>
            ))}
          </div>
        )}

        <div className="profile-secondary">
          <div className="profile-secondary-row">
            <span>Ranked Score</span>
            <span className={rainbowIf727(formatCompact(stats?.ranked_score))}>
              {formatCompact(stats?.ranked_score)}
            </span>
          </div>
          <div className="profile-secondary-row">
            <span>Play Time</span>
            <span className={rainbowIf727(formatPlayTime(stats?.play_time))}>
              {formatPlayTime(stats?.play_time)}
            </span>
          </div>
          <div className="profile-secondary-row">
            <span>Max Combo</span>
            <span className={rainbowIf727(formatNumber(stats?.maximum_combo))}>
              {formatNumber(stats?.maximum_combo)}x
            </span>
          </div>
          <div className="profile-secondary-row">
            <span>Total Hits</span>
            <span className={rainbowIf727(formatCompact(stats?.total_hits))}>
              {formatCompact(stats?.total_hits)}
            </span>
          </div>
          {allTimePeakRank != null && (
            <div className="profile-secondary-row">
              <span>Peak Rank <OsutrackCredit /></span>
              <span className={rainbowIf727(formatNumber(allTimePeakRank))}>
                #{formatNumber(allTimePeakRank)}
                {peakRankDate && (
                  <span className="profile-peak-date">
                    {' '}{new Date(peakRankDate).toLocaleDateString('en-US', { month: 'short', year: '2-digit' })}
                  </span>
                )}
              </span>
            </div>
          )}
          {allTimePeakAcc != null && (
            <div className="profile-secondary-row">
              <span>Peak Accuracy <OsutrackCredit /></span>
              <span className={rainbowIf727(allTimePeakAcc.toFixed(2))}>
                {allTimePeakAcc.toFixed(2)}%
              </span>
            </div>
          )}
        </div>
      </div>

      <UpdatedAt date={updatedAt} />
    </div>
  )
}
