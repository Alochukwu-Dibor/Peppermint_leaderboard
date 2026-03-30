'use client'

import { useEffect, useRef, useState } from 'react'

interface IntroBannerProps {
  eventName: string
  tagline?: string
  promoImageUrl: string
  boardVisible?: boolean
  onTransitionTrigger?: () => void
  bannerBlur?: never
  overlayOpacity?: never
}

export default function IntroBanner({ eventName, tagline, promoImageUrl, onTransitionTrigger }: IntroBannerProps) {
  const [imgError, setImgError] = useState(false)
  const [dismissed, setDismissed] = useState(false)
  const [fading, setFading] = useState(false)
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null)
  const dismissedRef = useRef(false)

  const dismiss = () => {
    if (dismissedRef.current) return
    dismissedRef.current = true
    setFading(true)
    onTransitionTrigger?.()
    // Remove from DOM after fade completes
    setTimeout(() => setDismissed(true), 600)
  }

  useEffect(() => {
    timerRef.current = setTimeout(dismiss, 3000)
    return () => { if (timerRef.current) clearTimeout(timerRef.current) }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  if (dismissed) return null

  return (
    <div
      style={{
        position: 'fixed',
        inset: 0,
        zIndex: 50,
        backgroundColor: imgError ? '#2D1D82' : '#1a0a4a',
        cursor: 'pointer',
        WebkitTapHighlightColor: 'transparent',
        touchAction: 'manipulation',
        userSelect: 'none',
        opacity: fading ? 0 : 1,
        transition: 'opacity 0.5s ease-out',
        pointerEvents: fading ? 'none' : 'auto',
      }}
      onClick={dismiss}
      onTouchEnd={(e) => { e.preventDefault(); dismiss() }}
      role="button"
      tabIndex={0}
      aria-label="Tap to view leaderboard"
      onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') dismiss() }}
    >
      {!imgError && (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={promoImageUrl}
          alt=""
          onError={() => setImgError(true)}
          style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover', objectPosition: 'center top', pointerEvents: 'none' }}
        />
      )}

      <div style={{ position: 'absolute', inset: 0, background: 'linear-gradient(to top, rgba(44,28,130,0.97) 0%, rgba(44,28,130,0.5) 45%, transparent 100%)', pointerEvents: 'none' }} />

      <div style={{ position: 'absolute', inset: 0, display: 'flex', flexDirection: 'column', justifyContent: 'flex-end', padding: '0 20px calc(env(safe-area-inset-bottom) + 48px)', pointerEvents: 'none' }}>
        <h1 style={{ fontSize: 'clamp(28px, 8vw, 48px)', fontWeight: 700, lineHeight: 1.1, color: '#fff', margin: 0 }}>
          {eventName}
        </h1>
        {tagline && (
          <p style={{ fontSize: 'clamp(14px, 4vw, 20px)', fontWeight: 400, color: 'rgba(255,255,255,0.75)', marginTop: '8px', lineHeight: 1.4 }}>
            {tagline}
          </p>
        )}
        <p style={{ fontSize: '13px', color: 'rgba(255,255,255,0.5)', marginTop: '24px', textAlign: 'center', letterSpacing: '0.05em' }}>
          TAP ANYWHERE TO CONTINUE
        </p>
        <div style={{ display: 'flex', justifyContent: 'center', marginTop: '8px' }}>
          <span className="chevron-bounce" style={{ color: '#FCCD65', fontSize: '20px' }} aria-hidden="true">∨</span>
        </div>
      </div>
    </div>
  )
}
