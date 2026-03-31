'use client'

import { useState } from 'react'
import { m, AnimatePresence } from 'motion/react'
import { deltaIn, deltaInTransition } from '@/lib/motionVariants'

interface DeltaBadgeProps {
  delta: number
  aliasId: string
  updateTimestamp: number
}

export default function DeltaBadge({ delta, aliasId, updateTimestamp }: DeltaBadgeProps) {
  const [visible, setVisible] = useState(true)

  if (delta === 0) {
    return (
      <span
        style={{
          fontSize: '11px',
          fontWeight: 600,
          color: 'var(--color-text-muted)',
        }}
        aria-hidden="true"
      >
        —
      </span>
    )
  }

  return (
    <AnimatePresence>
      {visible && (
        <m.span
          key={`delta-${aliasId}-${updateTimestamp}`}
          variants={deltaIn}
          initial="hidden"
          animate="visible"
          exit="exit"
          transition={deltaInTransition}
          onAnimationComplete={() => {
            setTimeout(() => setVisible(false), 3000)
          }}
          style={{
            fontSize: '11px',
            fontWeight: 600,
            color: delta > 0 ? 'var(--color-rank-up)' : 'var(--color-rank-down)',
            display: 'inline-block',
          }}
          aria-label={delta > 0 ? `Up ${delta}` : `Down ${Math.abs(delta)}`}
        >
          {delta > 0 ? `▲${delta}` : `▼${Math.abs(delta)}`}
        </m.span>
      )}
    </AnimatePresence>
  )
}
