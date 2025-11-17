"use client"
import { motion, Variants } from 'framer-motion'
import { PropsWithChildren } from 'react'

type Props = PropsWithChildren<{
  delay?: number
  y?: number
}>

export function MotionFadeIn({ children, delay = 0, y = 12 }: Props) {
  const variants: Variants = {
    hidden: { opacity: 0, y },
    show: {
      opacity: 1,
      y: 0,
      transition: { duration: 0.6, ease: 'easeOut', delay: delay / 1000 },
    },
  }

  return (
    <motion.div initial="hidden" whileInView="show" viewport={{ once: true, amount: 0.2 }} variants={variants}>
      {children}
    </motion.div>
  )
}

