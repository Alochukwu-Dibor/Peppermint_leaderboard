'use client'

import { useEffect, useRef } from 'react'
import { m, AnimatePresence, LayoutGroup } from 'motion/react'
import TopThreeCard from './TopThreeCard'
import RankRow from './RankRow'
import type { RankEntry, PrivateInfo } from '@/lib/types'

interface LeaderboardListProps {
  rankings: RankEntry[]
  prevRankings: RankEntry[]
  highlightedAlias: string | null
  searchQuery: string
  privateInfo: PrivateInfo | null
  updateTimestamp: number
}

export default function LeaderboardList({ rankings, prevRankings, highlightedAlias, searchQuery, privateInfo }: LeaderboardListProps) {
  const firstMatchRef = useRef<HTMLLIElement | null>(null)

  const highlightedIds = new Set<string>()
  if (highlightedAlias) {
    highlightedIds.add(highlightedAlias)
  } else if (searchQuery.trim().length > 0) {
    const q = searchQuery.trim().toLowerCase()
    rankings.forEach((entry) => {
      if (entry.alias.toLowerCase().includes(q)) highlightedIds.add(entry.aliasId)
    })
  }

  useEffect(() => {
    if (highlightedIds.size > 0 && firstMatchRef.current) {
      firstMatchRef.current.scrollIntoView({ behavior: 'smooth', block: 'nearest' })
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [highlightedAlias, searchQuery])

  if (rankings.length === 0) {
    return (
      <div style={{ textAlign: 'center', padding: '48px 16px' }}>
        <div style={{ fontSize: '48px', marginBottom: '16px' }} aria-hidden="true">👑</div>
        <h2 style={{ fontSize: '20px', fontWeight: 700, marginBottom: '8px', color: 'var(--color-text-primary)' }}>The board is wide open.</h2>
        <p style={{ color: 'var(--color-text-secondary)', fontSize: '16px' }}>Make your first transaction to claim the top spot</p>
      </div>
    )
  }

  let firstMatchSet = false

  return (
    <LayoutGroup>
      <m.ol layout style={{ listStyle: 'none', padding: '8px 12px 80px', margin: 0, display: 'flex', flexDirection: 'column' }} aria-label="Leaderboard">
        <AnimatePresence mode="popLayout">
          {rankings.map((entry) => {
            const isHighlighted = highlightedIds.has(entry.aliasId)
            const prevEntry = prevRankings.find((p) => p.aliasId === entry.aliasId)
            const prevRank = prevEntry?.rank ?? null

            let refCallback: ((el: HTMLLIElement | null) => void) | undefined
            if (isHighlighted && !firstMatchSet) {
              firstMatchSet = true
              refCallback = (el) => { firstMatchRef.current = el }
            }

            if (entry.rank <= 3) {
              return <TopThreeCard key={entry.aliasId} entry={entry} rank={entry.rank} isHighlighted={isHighlighted} privateInfo={isHighlighted ? privateInfo : null} prevRank={prevRank} ref={refCallback} />
            }
            return <RankRow key={entry.aliasId} entry={entry} rank={entry.rank} isHighlighted={isHighlighted} privateInfo={isHighlighted ? privateInfo : null} ref={refCallback} />
          })}
        </AnimatePresence>
      </m.ol>
    </LayoutGroup>
  )
}
