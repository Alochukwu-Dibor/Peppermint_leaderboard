'use client'

import { useState, forwardRef } from 'react'
import { m } from 'motion/react'
import type { RankEntry, PrivateInfo } from '@/lib/types'

interface TopThreeCardProps {
  entry: RankEntry
  rank: number
  isHighlighted: boolean
  privateInfo: PrivateInfo | null
  prevRank: number | null
}

const RANK_CONFIG = {
  1: { minHeight: '76px', badge: '👑', badgeSize: '26px', aliasFontSize: '18px', aliasFontWeight: 700, rankBg: 'linear-gradient(135deg, #fef3c7 0%, #fde68a 100%)', accentBorder: '#f59e0b', rankNumColor: '#b45309', shadow: '0 4px 16px rgba(245,158,11,0.22)', glowClass: 'card-rank-1' },
  2: { minHeight: '64px', badge: '🥈', badgeSize: '22px', aliasFontSize: '15px', aliasFontWeight: 600, rankBg: 'linear-gradient(135deg, #f3f4f6 0%, #e5e7eb 100%)', accentBorder: '#9ca3af', rankNumColor: '#4b5563', shadow: '0 3px 12px rgba(0,0,0,0.10)', glowClass: 'card-rank-2' },
  3: { minHeight: '58px', badge: '🥉', badgeSize: '20px', aliasFontSize: '15px', aliasFontWeight: 600, rankBg: 'linear-gradient(135deg, #fff7ed 0%, #fed7aa 100%)', accentBorder: '#fb923c', rankNumColor: '#c2410c', shadow: '0 2px 10px rgba(251,146,60,0.18)', glowClass: 'card-rank-3' },
} as const

const TopThreeCard = forwardRef<HTMLLIElement, TopThreeCardProps>(function TopThreeCard(
  { entry, rank, isHighlighted, privateInfo }, ref
) {
  const [isAnimating, setIsAnimating] = useState(false)
  const config = RANK_CONFIG[rank as 1 | 2 | 3]

  return (
    <m.li
      ref={ref}
      layout="position"
      transition={{ layout: { type: 'spring', stiffness: 400, damping: 35, mass: 0.8 } }}
      onLayoutAnimationStart={() => setIsAnimating(true)}
      onLayoutAnimationComplete={() => setIsAnimating(false)}
      className={isHighlighted ? undefined : config.glowClass}
      aria-label={`Rank ${rank}: ${entry.alias}`}
      style={{
        minHeight: config.minHeight,
        display: 'flex',
        alignItems: 'center',
        padding: '10px 14px',
        background: isHighlighted ? '#3D2AA0' : config.rankBg,
        border: isHighlighted ? '2px solid #2D1D82' : `1px solid ${config.accentBorder}`,
        borderLeft: isHighlighted ? '4px solid #2D1D82' : `5px solid ${config.accentBorder}`,
        borderRadius: '2px',
        gap: '12px',
        listStyle: 'none',
        willChange: isAnimating ? 'transform' : 'auto',
        cursor: 'default',
        position: 'relative',
        marginBottom: '6px',
        boxShadow: isHighlighted ? '0 0 0 2px #FF802B, 0 0 12px 4px rgba(255,128,43,0.7), 0 0 24px 8px rgba(255,128,43,0.3)' : config.shadow,
        transition: 'background 200ms ease, box-shadow 200ms ease',
      }}
    >
      <div style={{ width: '34px', display: 'flex', flexDirection: 'column', alignItems: 'center', flexShrink: 0, gap: '2px' }}>
        <span style={{ fontSize: config.badgeSize, lineHeight: 1 }} aria-hidden="true">{config.badge}</span>
        <span style={{ fontSize: '10px', fontWeight: 800, color: isHighlighted ? 'rgba(255,255,255,0.7)' : config.rankNumColor, letterSpacing: '0.04em' }}>#{rank}</span>
      </div>
      <div style={{ flex: 1, minWidth: 0 }}>
        <span style={{ fontSize: config.aliasFontSize, fontWeight: config.aliasFontWeight, display: 'block', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', color: isHighlighted ? '#fff' : '#111827' }}>
          {entry.alias}
        </span>
        {isHighlighted && privateInfo && (
          <span style={{ fontSize: '11px', color: 'rgba(255,255,255,0.6)', display: 'block', marginTop: '2px' }}>
            {privateInfo.firstNameInitial}
          </span>
        )}
      </div>
    </m.li>
  )
})

export default TopThreeCard
