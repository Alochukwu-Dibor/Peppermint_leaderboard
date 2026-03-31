export interface RankEntry {
  aliasId: string
  alias: string
  rank: number
  rank_delta: number
}

export interface EventMeta {
  eventId: string
  eventName: string
  tagline?: string
  eventEndTime: string
  promoImageUrl: string
}

export interface FindMeResult {
  found: boolean
  inTop10: boolean
  aliasId?: string
  alias?: string
  rank?: number
  rank_delta?: number
  firstNameInitial?: string
}

export interface PrivateInfo {
  aliasId: string
  firstNameInitial: string
}

export type ConnectionStatus = 'connecting' | 'live' | 'reconnecting' | 'error'
export type SearchStatus = 'idle' | 'not_found' | 'out_of_top10' | 'found'

export interface LeaderboardState {
  rankings: RankEntry[]
  eventMeta: EventMeta
  connectionStatus: ConnectionStatus
  highlightedAlias: string | null
  privateInfo: PrivateInfo | null
  prevRankings: RankEntry[]
  boardVisible: boolean
  searchStatus: SearchStatus
}

export type LeaderboardAction =
  | { type: 'UPDATE_RANKINGS'; payload: { rankings: RankEntry[] } }
  | { type: 'SET_CONNECTION_STATUS'; payload: ConnectionStatus }
  | { type: 'SET_HIGHLIGHTED_ALIAS'; payload: { aliasId: string; privateInfo: PrivateInfo } }
  | { type: 'CLEAR_HIGHLIGHT' }
  | { type: 'SET_SEARCH_STATUS'; payload: SearchStatus }
  | { type: 'SHOW_BOARD' }

export interface UseLeaderboardStreamOptions {
  eventId: string
  mockMode?: boolean
  pollInterval?: number
}

export interface MockIdentityEntry {
  userId: string
  firstName: string
  lastName: string
  aliasId: string
}
