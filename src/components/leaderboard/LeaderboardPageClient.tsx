'use client'

import dynamic from 'next/dynamic'

const LeaderboardPage = dynamic(
  () => import('./LeaderboardPage'),
  {
    ssr: false,
    loading: () => (
      <div style={{ position: 'fixed', inset: 0, backgroundColor: '#1a0a4a', backgroundImage: "url('/Intro%20banner.png')", backgroundSize: 'cover', backgroundPosition: 'center top', zIndex: 50 }}>
        <div style={{ position: 'absolute', inset: 0, background: 'linear-gradient(to top, rgba(44,28,130,0.97) 0%, rgba(44,28,130,0.5) 45%, transparent 100%)' }} />
      </div>
    ),
  }
)

export default function LeaderboardPageClient({ eventId }: { eventId: string }) {
  return <LeaderboardPage eventId={eventId} />
}
