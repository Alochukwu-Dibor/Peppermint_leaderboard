'use client'

import { useReducer, useCallback, useRef, useState } from 'react'
import { MotionConfig, LazyMotion, domMax } from 'motion/react'
import type { LeaderboardState, LeaderboardAction, RankEntry, EventMeta, ConnectionStatus, PrivateInfo, FindMeResult } from '@/lib/types'
import { mockEventMeta } from '@/lib/mockLeaderboard'
import { useLeaderboardStream } from '@/hooks/useLeaderboardStream'
import { useAliasSearch } from '@/hooks/useAliasSearch'
import { useScrollCompression } from '@/hooks/useScrollCompression'
import IntroBanner from '@/components/leaderboard/IntroBanner'
import StickyHeader from '@/components/leaderboard/StickyHeader'
import LeaderboardList from '@/components/leaderboard/LeaderboardList'
import FindMeBar from '@/components/leaderboard/FindMeBar'
import ConnectionBanner from '@/components/leaderboard/ConnectionBanner'

interface LeaderboardPageProps { eventId: string }

const initialState: LeaderboardState = {
  rankings: [], eventMeta: mockEventMeta, connectionStatus: 'connecting',
  highlightedAlias: null, privateInfo: null, prevRankings: [],
  boardVisible: true, searchStatus: 'idle',
}

function reducer(state: LeaderboardState, action: LeaderboardAction): LeaderboardState {
  switch (action.type) {
    case 'UPDATE_RANKINGS': return { ...state, prevRankings: state.rankings, rankings: action.payload.rankings }
    case 'SET_CONNECTION_STATUS': return { ...state, connectionStatus: action.payload }
    case 'SET_HIGHLIGHTED_ALIAS': return { ...state, highlightedAlias: action.payload.aliasId, privateInfo: action.payload.privateInfo, searchStatus: 'found' }
    case 'CLEAR_HIGHLIGHT': return { ...state, highlightedAlias: null, privateInfo: null, searchStatus: 'idle' }
    case 'SET_SEARCH_STATUS': return { ...state, searchStatus: action.payload }
    case 'SHOW_BOARD': return { ...state, boardVisible: true }
    default: return state
  }
}

export default function LeaderboardPage({ eventId }: LeaderboardPageProps) {
  const [state, dispatch] = useReducer(reducer, initialState)
  const [updateTimestamp, setUpdateTimestamp] = useState(0)
  const [searchQuery, setSearchQuery] = useState('')
  const liveAnnouncementRef = useRef<string>('')
  const { headerHeight } = useScrollCompression()
  const prevRankingsRef = useRef<RankEntry[]>([])
  const rankingsRef = useRef<RankEntry[]>([])
  const searchQueryRef = useRef('')

  const onRankingsUpdate = useCallback((rankings: RankEntry[]) => {
    const topMover = rankings.find((entry) => {
      const prev = prevRankingsRef.current.find((p) => p.aliasId === entry.aliasId)
      return prev && entry.rank === 1 && prev.rank !== 1
    })
    if (topMover) liveAnnouncementRef.current = `${topMover.alias} has moved to rank 1`
    prevRankingsRef.current = rankings
    rankingsRef.current = rankings
    dispatch({ type: 'UPDATE_RANKINGS', payload: { rankings } })
    setUpdateTimestamp(Date.now())
  }, [])

  const onConnectionStatus = useCallback((status: ConnectionStatus) => {
    dispatch({ type: 'SET_CONNECTION_STATUS', payload: status })
  }, [])

  const onEventMeta = useCallback((_meta: EventMeta) => {}, [])

  useLeaderboardStream({ eventId, mockMode: true, pollInterval: 5000 }, { onRankingsUpdate, onConnectionStatus, onEventMeta })

  const onFound = useCallback((aliasId: string, privateInfo: PrivateInfo) => {
    dispatch({ type: 'SET_HIGHLIGHTED_ALIAS', payload: { aliasId, privateInfo } })
  }, [])

  const onNotFound = useCallback(() => {
    const q = searchQueryRef.current.trim().toLowerCase()
    const clientMatch = q && rankingsRef.current.some((entry) => entry.alias.toLowerCase().includes(q))
    if (!clientMatch) dispatch({ type: 'SET_SEARCH_STATUS', payload: 'not_found' })
  }, [])

  const onOutOfTop10 = useCallback((_result: FindMeResult) => {
    dispatch({ type: 'SET_SEARCH_STATUS', payload: 'out_of_top10' })
  }, [])

  const { search } = useAliasSearch(eventId, { onFound, onNotFound, onOutOfTop10 })

  const handleSearch = useCallback((query: string) => {
    searchQueryRef.current = query
    setSearchQuery(query)
    search(query)
  }, [search])

  const handleClear = useCallback(() => {
    searchQueryRef.current = ''
    setSearchQuery('')
    dispatch({ type: 'CLEAR_HIGHLIGHT' })
  }, [])

  const handleTransitionTrigger = useCallback(() => {
    dispatch({ type: 'SHOW_BOARD' })
  }, [])

  return (
    <LazyMotion features={domMax}>
      <MotionConfig reducedMotion="user">
        <div aria-live="polite" aria-atomic="true" className="sr-only" suppressHydrationWarning>
          {liveAnnouncementRef.current}
        </div>

        <IntroBanner
          eventName={state.eventMeta.eventName}
          tagline={state.eventMeta.tagline}
          promoImageUrl={state.eventMeta.promoImageUrl}
          boardVisible={state.boardVisible}
          onTransitionTrigger={handleTransitionTrigger}
          bannerBlur={undefined as never}
          overlayOpacity={undefined as never}
        />

        <div style={{ position: 'fixed', inset: 0, zIndex: 20, overflowY: 'auto', WebkitOverflowScrolling: 'touch', background: '#2D1D82' }}>
          <StickyHeader
            eventName={state.eventMeta.eventName}
            eventEndTime={state.eventMeta.eventEndTime}
            connectionStatus={state.connectionStatus}
            headerHeight={headerHeight}
          />
          <FindMeBar onSearch={handleSearch} onClear={handleClear} searchStatus={state.searchStatus} />
          <LeaderboardList
            rankings={state.rankings}
            prevRankings={state.prevRankings}
            highlightedAlias={state.highlightedAlias}
            searchQuery={searchQuery}
            privateInfo={state.privateInfo}
            updateTimestamp={updateTimestamp}
          />
          <ConnectionBanner connectionStatus={state.connectionStatus} />
        </div>
      </MotionConfig>
    </LazyMotion>
  )
}
