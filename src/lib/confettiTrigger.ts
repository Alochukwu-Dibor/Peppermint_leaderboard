export async function triggerConfetti(): Promise<void> {
  const confetti = (await import('canvas-confetti')).default
  confetti({
    particleCount: 70,
    spread: 60,
    origin: { y: 0.55 },
    colors: ['#FCCD65', '#FF802B', '#D45500', '#439373', '#FFFFFF'],
    scalar: 0.85,
    gravity: 1.2,
  })
}
