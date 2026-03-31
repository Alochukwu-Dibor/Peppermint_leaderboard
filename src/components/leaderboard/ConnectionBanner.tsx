'use client'

import type { ConnectionStatus } from '@/lib/types'

interface ConnectionBannerProps {
  connectionStatus: ConnectionStatus
}

export default function ConnectionBanner({ connectionStatus }: ConnectionBannerProps) {
  if (connectionStatus === 'live' || connectionStatus === 'connecting') return null
  return (
    <div role="status" aria-live="polite" style={{ position: 'fixed', bottom: '16px', left: '50%', transform: 'translateX(-50%)', background: 'rgba(28,17,82,0.95)', border: '1px solid rgba(255,255,255,0.08)', padding: '8px 16px', fontSize: '13px', color: connectionStatus === 'error' ? 'var(--color-accent-light)' : 'var(--color-text-secondary)', zIndex: 50, whiteSpace: 'nowrap', backdropFilter: 'blur(8px)' }}>
      {connectionStatus === 'reconnecting' ? 'Reconnecting...' : 'Connection lost — please refresh'}
    </div>
  )
}
