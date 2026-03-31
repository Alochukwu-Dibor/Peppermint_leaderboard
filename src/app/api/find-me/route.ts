import { NextRequest, NextResponse } from 'next/server'
import { mockIdentityMap, mockRankings } from '@/lib/mockLeaderboard'
import type { FindMeResult } from '@/lib/types'

export async function POST(req: NextRequest) {
  const body = await req.json()
  const { query } = body as { query: string; eventId: string }

  if (!query?.trim()) {
    return NextResponse.json({ found: false, inTop10: false } satisfies FindMeResult)
  }

  const q = query.trim().toLowerCase()

  // 1. Try alias match first
  const aliasMatch = mockRankings.find(
    (entry) => entry.alias.toLowerCase() === q || entry.alias.toLowerCase().includes(q)
  )

  if (aliasMatch) {
    const identityEntry = mockIdentityMap.find((i) => i.aliasId === aliasMatch.aliasId)
    const firstNameInitial = identityEntry ? `${identityEntry.firstName} ${identityEntry.lastName.charAt(0)}.` : undefined
    return NextResponse.json({ found: true, inTop10: true, aliasId: aliasMatch.aliasId, alias: aliasMatch.alias, rank: aliasMatch.rank, rank_delta: aliasMatch.rank_delta, firstNameInitial } satisfies FindMeResult)
  }

  // 2. Try real name / user ID match
  const identityMatch = mockIdentityMap.find(
    (entry) =>
      entry.firstName.toLowerCase() === q ||
      entry.lastName.toLowerCase() === q ||
      `${entry.firstName} ${entry.lastName}`.toLowerCase() === q ||
      entry.userId.toLowerCase() === q
  )

  if (!identityMatch) {
    return NextResponse.json({ found: false, inTop10: false } satisfies FindMeResult)
  }

  const rankEntry = mockRankings.find((r) => r.aliasId === identityMatch.aliasId)
  const firstNameInitial = `${identityMatch.firstName} ${identityMatch.lastName.charAt(0)}.`

  return NextResponse.json({
    found: true,
    inTop10: rankEntry !== undefined,
    aliasId: identityMatch.aliasId,
    alias: rankEntry?.alias,
    rank: rankEntry?.rank,
    rank_delta: rankEntry?.rank_delta,
    firstNameInitial,
  } satisfies FindMeResult)
}
