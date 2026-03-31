'use client'

import { useState, useEffect } from 'react'

interface CountdownTimerProps {
  eventEndTime: string
}

function formatTime(s: number): string {
  if (s <= 0) return '00:00:00'
  const h = Math.floor(s / 3600)
  const m = Math.floor((s % 3600) / 60)
  const sec = s % 60
  return [h, m, sec].map((v) => String(v).padStart(2, '0')).join(':')
}

function getColor(s: number): string {
  if (s <= 0) return 'var(--color-text-muted)'
  if (s < 600) return 'var(--color-accent)'
  if (s < 1800) return 'var(--color-accent-light)'
  return 'var(--color-gold)'
}

export default function CountdownTimer({ eventEndTime }: CountdownTimerProps) {
  const [secondsLeft, setSecondsLeft] = useState<number | null>(null)

  useEffect(() => {
    const compute = () => Math.max(0, Math.floor((new Date(eventEndTime).getTime() - Date.now()) / 1000))
    setSecondsLeft(compute())
    const interval = setInterval(() => setSecondsLeft(compute()), 1000)
    return () => clearInterval(interval)
  }, [eventEndTime])

  if (secondsLeft === null) return null
  const ended = secondsLeft <= 0

  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: '4px', flexShrink: 0 }}>
      {!ended && <span style={{ fontSize: '10px', color: 'var(--color-text-muted)', letterSpacing: '0.12em', textTransform: 'uppercase' }}>ENDS IN</span>}
      <span className={secondsLeft < 600 && !ended ? 'countdown-urgent' : ''} style={{ fontSize: '13px', fontWeight: 600, fontVariantNumeric: 'tabular-nums', color: getColor(secondsLeft) }}>
        {ended ? 'ENDED' : formatTime(secondsLeft)}
      </span>
    </div>
  )
}
