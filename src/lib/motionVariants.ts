import type { Variants, Transition } from 'motion/react'

export const boardSlideUp: Variants = {
  hidden: { y: '100vh' },
  visible: { y: 0 },
}

export const boardSlideUpTransition: Transition = {
  type: 'spring',
  stiffness: 200,
  damping: 30,
}

export const bannerOverlayVariants: Variants = {
  hidden: { opacity: 0 },
  visible: { opacity: 0.65 },
}

export const bannerOverlayTransition: Transition = {
  duration: 0.5,
}

export const layoutTransition: Transition = {
  type: 'spring',
  stiffness: 280,
  damping: 28,
  mass: 0.9,
}

export const deltaIn: Variants = {
  hidden: { scale: 0, opacity: 0 },
  visible: { scale: 1, opacity: 1 },
  exit: { opacity: 0, scale: 0.8 },
}
