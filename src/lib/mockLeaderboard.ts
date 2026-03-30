import type { RankEntry, EventMeta, MockIdentityEntry } from './types'

export const mockEventMeta: EventMeta = {
  eventId: 'event-demo-001',
  eventName: 'Lagos Gala Night 2026',
  tagline: 'The night belongs to the bold.',
  eventEndTime: new Date(Date.now() + 2 * 60 * 60 * 1000).toISOString(),
  promoImageUrl: '/Intro%20banner.png',
}

export const mockRankings: RankEntry[] = [
  { aliasId: 'alias-001', alias: 'Silent Falcon',  rank: 1,  rank_delta: 2  },
  { aliasId: 'alias-002', alias: 'Velvet Rhino',   rank: 2,  rank_delta: -1 },
  { aliasId: 'alias-003', alias: 'Cosmic Mango',   rank: 3,  rank_delta: 0  },
  { aliasId: 'alias-004', alias: 'Iron Gazelle',   rank: 4,  rank_delta: 3  },
  { aliasId: 'alias-005', alias: 'Amber Sphinx',   rank: 5,  rank_delta: -2 },
  { aliasId: 'alias-006', alias: 'Neon Panther',   rank: 6,  rank_delta: 1  },
  { aliasId: 'alias-007', alias: 'Jade Condor',    rank: 7,  rank_delta: 0  },
  { aliasId: 'alias-008', alias: 'Solar Lynx',     rank: 8,  rank_delta: -1 },
  { aliasId: 'alias-009', alias: 'Onyx Stallion',  rank: 9,  rank_delta: 4  },
  { aliasId: 'alias-010', alias: 'Crimson Ibis',   rank: 10, rank_delta: -3 },
]

export const mockIdentityMap: MockIdentityEntry[] = [
  { userId: 'user-001', firstName: 'Alo',    lastName: 'Ibrahim',  aliasId: 'alias-001' },
  { userId: 'user-002', firstName: 'Chidi',  lastName: 'Okafor',   aliasId: 'alias-002' },
  { userId: 'user-003', firstName: 'Fatima', lastName: 'Bello',    aliasId: 'alias-003' },
  { userId: 'user-004', firstName: 'Emeka',  lastName: 'Nwosu',    aliasId: 'alias-004' },
  { userId: 'user-005', firstName: 'Ngozi',  lastName: 'Adeyemi',  aliasId: 'alias-005' },
  { userId: 'user-006', firstName: 'Tunde',  lastName: 'Fashola',  aliasId: 'alias-006' },
  { userId: 'user-007', firstName: 'Amaka',  lastName: 'Eze',      aliasId: 'alias-007' },
  { userId: 'user-008', firstName: 'Seun',   lastName: 'Adesanya', aliasId: 'alias-008' },
  { userId: 'user-009', firstName: 'Kemi',   lastName: 'Okonkwo',  aliasId: 'alias-009' },
  { userId: 'user-010', firstName: 'Biodun', lastName: 'Alabi',    aliasId: 'alias-010' },
]
