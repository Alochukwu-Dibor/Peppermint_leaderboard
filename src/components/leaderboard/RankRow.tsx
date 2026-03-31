'use client'

import { useState, forwardRef } from 'react'
import { m } from 'motion/react'
import type { RankEntry, PrivateInfo } from '@/lib/types'

interface RankRowProps {
  entry: RankEntry
  rank: number
  isHighlighted: boolean
  privateInfo: PrivateInfo | null
}

const RankRow = forwardRef<HTMLLIElement, RankRowProps>(function RankRow(
  { entry, rank, isHighlighted, privateInfo }, ref
) {
  const [isAnimating, setIsAnimating] = useState(false)

  return (
    <m.li
      ref={ref}
      layout="position"
      transition={{ layout: { type: 'spring', stiffness: 400, damping: 35, mass: 0.8 } }}
      onLayoutAnimationStart={() => setIsAnimating(true)}
      onLayoutAnimationComplete={() => setIsAnimating(false)}
      aria-label={`Rank ${rank}: ${entry.alias}`}
      style={{
        minHeight: '52px',
        display: 'flex',
        alignItems: 'center',
        padding: '10px 14px',
        background: isHighlighted ? '#3D2AA0' : '#FFFFFF',
        border: isHighlighted ? '2px solid #2D1D82' : '1px solid rgba(0,0,0,0.07)',
        borderLeft: isHighlighted ? '4px solid #2D1D82' : '4px solid #e5e7eb',
        borderRadius: '2px',
        gap: '12px',
        listStyle: 'none',
        willChange: isAnimating ? 'transform' : 'auto',
        cursor: 'default',
        marginBottom: '6px',
        boxShadow: isHighlighted ? '0 0 0 2px #FF802B, 0 0 12px 4px rgba(255,128,43,0.7), 0 0 24px 8px rgba(255,128,43,0.3)' : '0 1px 3px rgba(0,0,0,0.06)',
        transition: 'background 200ms ease, box-shadow 200ms ease',
      }}
    >
      <span style={{ width: '26px', fontWeight: 700, fontSize: '13px', flexShrink: 0, color: isHighlighted ? '#fff' : '#6b7280', textAlign: 'center' }}>
        {rank}
      </span>
      <div style={{ flex: 1, minWidth: 0 }}>
        <span style={{ fontSize: '15px', fontWeight: 500, display: 'block', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', color: isHighlighted ? '#fff' : '#111827' }}>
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

export default RankRow
