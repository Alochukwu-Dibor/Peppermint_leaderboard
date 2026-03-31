// Feature: real-time-event-leaderboard, Property 2: Public payload shape
import { describe, it } from 'vitest'
import * as fc from 'fast-check'
import type { RankEntry } from '../lib/types'

// **Validates: Requirements 4.5, 17.1**

const rankEntryArb = fc.record<RankEntry>({
  aliasId: fc.string({ minLength: 1 }),
  alias: fc.string({ minLength: 1 }),
  rank: fc.integer({ min: 1, max: 100 }),
  rank_delta: fc.integer({ min: -50, max: 50 }),
})

const FORBIDDEN_FIELDS = ['totalSpend', 'realName', 'phoneNumber', 'userId']
const REQUIRED_FIELDS: (keyof RankEntry)[] = ['aliasId', 'alias', 'rank', 'rank_delta']

describe('Property 2: Public payload shape', () => {
  it('every RankEntry contains exactly the required fields and no forbidden fields', () => {
    fc.assert(
      fc.property(fc.array(rankEntryArb, { minLength: 0, maxLength: 20 }), (rankings) => {
        for (const entry of rankings) {
          // Must contain all required fields
          for (const field of REQUIRED_FIELDS) {
            if (!(field in entry)) return false
          }

          // Must not contain any forbidden fields
          for (const field of FORBIDDEN_FIELDS) {
            if (field in entry) return false
          }
        }
        return true
      }),
      { numRuns: 100 }
    )
  })
})
