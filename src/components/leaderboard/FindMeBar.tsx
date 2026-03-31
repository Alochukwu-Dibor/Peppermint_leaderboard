'use client'

import { useRef, useState } from 'react'
import type { SearchStatus } from '@/lib/types'

interface FindMeBarProps {
  onSearch: (query: string) => void
  onClear: () => void
  searchStatus: SearchStatus
}

export default function FindMeBar({ onSearch, onClear, searchStatus }: FindMeBarProps) {
  const inputRef = useRef<HTMLInputElement>(null)
  const [focused, setFocused] = useState(false)
  const [hasValue, setHasValue] = useState(false)

  const handleSubmit = () => {
    const value = inputRef.current?.value ?? ''
    if (value.trim()) onSearch(value.trim())
  }

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setHasValue(e.target.value.length > 0)
    if (!e.target.value) onClear()
  }

  const handleClear = () => {
    if (inputRef.current) inputRef.current.value = ''
    setHasValue(false)
    onClear()
  }

  return (
    <div style={{ padding: '12px 16px 8px' }}>
      <div style={{ display: 'flex', alignItems: 'center', border: focused ? '1.5px solid rgba(252,205,101,0.6)' : '1px solid rgba(255,255,255,0.18)', background: 'rgba(255,255,255,0.07)', backdropFilter: 'blur(8px)', WebkitBackdropFilter: 'blur(8px)', borderRadius: '4px', transition: 'border-color 150ms ease', overflow: 'hidden' }}>
        <input
          ref={inputRef}
          type="text"
          placeholder="Find yourself on the board..."
          onChange={handleChange}
          onKeyDown={(e) => { if (e.key === 'Enter') handleSubmit() }}
          onFocus={() => setFocused(true)}
          onBlur={() => setFocused(false)}
          aria-label="Search for yourself on the leaderboard"
          style={{ flex: 1, background: 'transparent', border: 'none', color: '#fff', fontSize: '16px', padding: '0 12px', minHeight: '48px', outline: 'none', fontFamily: 'var(--font-family)', WebkitAppearance: 'none' }}
        />
        {hasValue && (
          <button onClick={handleClear} aria-label="Clear search" style={{ background: 'transparent', border: 'none', color: 'rgba(255,255,255,0.5)', cursor: 'pointer', padding: '0 8px', minHeight: '48px', display: 'flex', alignItems: 'center', justifyContent: 'center', WebkitTapHighlightColor: 'transparent', touchAction: 'manipulation', flexShrink: 0 }}>
            <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
              <path d="M12 4L4 12M4 4l8 8" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round"/>
            </svg>
          </button>
        )}
        <button onClick={handleSubmit} aria-label="Search" style={{ background: 'var(--color-accent)', border: 'none', color: '#fff', cursor: 'pointer', padding: '0 16px', minHeight: '48px', minWidth: '48px', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0, WebkitTapHighlightColor: 'transparent', touchAction: 'manipulation' }}>
          <svg width="18" height="18" viewBox="0 0 18 18" fill="none">
            <circle cx="7.5" cy="7.5" r="5" stroke="white" strokeWidth="1.8"/>
            <path d="M11.5 11.5L15 15" stroke="white" strokeWidth="1.8" strokeLinecap="round"/>
          </svg>
        </button>
      </div>
      {(searchStatus === 'not_found' || searchStatus === 'out_of_top10') && (
        <p role="alert" style={{ color: '#ffffff', fontSize: '13px', marginTop: '6px', padding: '0 2px' }}>
          You are not on the leaderboard yet. Keep spending to climb 💚
        </p>
      )}
    </div>
  )
}
