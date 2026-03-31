'use client'

import { useScroll, useTransform } from 'motion/react'

export function useScrollCompression() {
  const { scrollY } = useScroll()
  const headerHeight = useTransform(scrollY, [0, 200], ['100vh', '56px'])
  const bannerBlur = useTransform(scrollY, [0, 200], [0, 10])
  const titleScale = useTransform(scrollY, [0, 200], [1, 0.6])
  const overlayOpacity = useTransform(scrollY, [0, 200], [0, 0.65])
  return { scrollY, headerHeight, bannerBlur, titleScale, overlayOpacity }
}
