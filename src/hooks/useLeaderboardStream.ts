'use client'

import { useEffect, useRef } from 'react'
import type { RankEntry, EventMeta, ConnectionStatus, UseLeaderboardStreamOptions } from '@/lib/types'
import { mockRankings, mockEventMeta } from '@/lib/mockLeaderboard'

type StreamCallbacks = {
  onRankingsUpdate: (rankings: RankEntry[]) => void
  onConnectionStatus: (status: ConnectionStatus) => void
  onEventMeta: (meta: EventMeta) => void
}

function shuffleRankings(rankings: RankEntry[]): RankEntry[] {
  const moverIndex = Math.floor(Math.random() * (rankings.length - 1)) + 1
  const moveBy = Math.random() < 0.7 ? 1 : 2
  const targetIndex = Math.max(0, moverIndex - moveBy)
  if (moverIndex === targetIndex) return rankings
  const reordered = [...rankings]
  const [mover] = reordered.splice(moverIndex, 1)
  reordered.splice(targetIndex, 0, mover)
  return reordered.map((entry, i) => ({ ...entry, rank: i + 1 }))
}

function computeDeltas(newRankings: RankEntry[], prevRankings: RankEntry[]): RankEntry[] {
  return newRankings.map((entry) => {
    const prev = prevRankings.find((p) => p.aliasId === entry.aliasId)
    const prevRank = prev?.rank ?? entry.rank
    return { ...entry, rank_delta: prevRank - entry.rank }
  })
}

export function useLeaderboardStream(
  options: UseLeaderboardStreamOptions,
  callbacks: StreamCallbacks
) {
  const { mockMode = true, pollInterval = 5000 } = options
  const prevRankingsRef = useRef<RankEntry[]>(mockRankings)
  const callbacksRef = useRef(callbacks)
  callbacksRef.current = callbacks

  useEffect(() => {
    if (!mockMode) return

    callbacksRef.current.onEventMeta(mockEventMeta)
    callbacksRef.current.onConnectionStatus('connecting')

    const connectTimeout = setTimeout(() => {
      const withDeltas = computeDeltas(mockRankings, prevRankingsRef.current)
      callbacksRef.current.onRankingsUpdate(withDeltas)
      callbacksRef.current.onConnectionStatus('live')
      prevRankingsRef.current = withDeltas
    }, 800)

    const interval = setInterval(() => {
      const shuffled = shuffleRankings(prevRankingsRef.current)
      const withDeltas = computeDeltas(shuffled, prevRankingsRef.current)
      callbacksRef.current.onRankingsUpdate(withDeltas)
      prevRankingsRef.current = withDeltas
    }, pollInterval)

    return () => {
      clearTimeout(connectTimeout)
      clearInterval(interval)
    }
  }, [mockMode, pollInterval, options.eventId])
}
