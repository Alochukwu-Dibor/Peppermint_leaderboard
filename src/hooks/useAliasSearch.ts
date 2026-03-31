'use client'

import { useCallback } from 'react'
import type { FindMeResult, PrivateInfo } from '@/lib/types'

type AliasSearchCallbacks = {
  onFound: (aliasId: string, privateInfo: PrivateInfo, inTop10: boolean) => void
  onNotFound: () => void
  onOutOfTop10: (result: FindMeResult) => void
}

export function useAliasSearch(eventId: string, callbacks: AliasSearchCallbacks) {
  const search = useCallback(
    async (query: string) => {
      if (!query.trim()) return
      try {
        const res = await fetch('/api/find-me', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ query: query.trim(), eventId }),
        })
        if (!res.ok) { callbacks.onNotFound(); return }
        const result: FindMeResult = await res.json()
        if (!result.found) { callbacks.onNotFound(); return }
        if (!result.inTop10) { callbacks.onOutOfTop10(result); return }
        if (result.aliasId && result.firstNameInitial) {
          callbacks.onFound(
            result.aliasId,
            { aliasId: result.aliasId, firstNameInitial: result.firstNameInitial },
            true
          )
        }
      } catch {
        callbacks.onNotFound()
      }
    },
    [eventId, callbacks]
  )
  return { search }
}
