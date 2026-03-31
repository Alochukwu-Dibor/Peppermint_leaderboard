import { notFound } from 'next/navigation'
import { mockEventMeta } from '@/lib/mockLeaderboard'
import LeaderboardPageClient from '@/components/leaderboard/LeaderboardPageClient'

interface PageProps {
  params: Promise<{ eventId: string }>
}

export default async function Page({ params }: PageProps) {
  const { eventId } = await params
  if (!eventId || eventId !== mockEventMeta.eventId) notFound()
  return <LeaderboardPageClient eventId={eventId} />
}
