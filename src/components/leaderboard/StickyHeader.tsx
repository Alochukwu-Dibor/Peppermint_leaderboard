'use client'

import CountdownTimer from './CountdownTimer'
import type { ConnectionStatus } from '@/lib/types'
import type { MotionValue } from 'motion/react'

interface StickyHeaderProps {
  eventName: string
  eventEndTime: string
  connectionStatus: ConnectionStatus
  headerHeight: MotionValue<string>
}

export default function StickyHeader({ eventName, eventEndTime, connectionStatus }: StickyHeaderProps) {
  return (
    <div style={{ position: 'sticky', top: 0, zIndex: 30, backgroundImage: "url('/header-bg.jpg')", backgroundSize: 'cover', backgroundPosition: 'center', paddingTop: 'env(safe-area-inset-top)' }}>
      <div style={{ position: 'absolute', inset: 0, background: 'rgba(28,17,82,0.88)' }} />
      <div style={{ position: 'relative', zIndex: 1, height: '56px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '0 16px', gap: '8px' }}>
        <span style={{ fontSize: '13px', fontWeight: 600, color: '#fff', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', flex: 1, minWidth: 0 }}>
          {eventName}
        </span>
        {connectionStatus === 'live' && (
          <span style={{ color: 'var(--color-green)', fontSize: '11px', fontWeight: 700, display: 'flex', alignItems: 'center', gap: '4px', flexShrink: 0 }} aria-label="Live">
            <span style={{ width: '6px', height: '6px', borderRadius: '50%', background: 'var(--color-green)', display: 'inline-block' }} />
            LIVE
          </span>
        )}
        <CountdownTimer eventEndTime={eventEndTime} />
      </div>
    </div>
  )
}
