"use client"

import React, { useMemo, useRef } from "react"
import { motion, useInView } from "framer-motion"
import clsx from "clsx"

type RevealProps = {
  as?: React.ElementType
  children: React.ReactNode
  className?: string
  /** Initial translateY in px (positive moves up during reveal) */
  y?: number
  /** Initial opacity (0..1) */
  fromOpacity?: number
  /** Stagger between children in seconds */
  stagger?: number
  /** Delay before starting in seconds */
  delay?: number
  /** Duration of each item animation in seconds */
  duration?: number
  /** Easing (framer-motion ease) */
  ease?: any
  /** Only animate first time it becomes visible */
  once?: boolean
  /** Intersection observer threshold (0..1) */
  threshold?: number
}

export function Reveal({
  as: Tag = "div",
  children,
  className,
  y = 12,
  fromOpacity = 0,
  stagger = 0.06,
  delay = 0,
  duration = 0.35,
  ease = "easeOut",
  once = true,
  threshold = 0.2,
}: RevealProps) {
  const ref = useRef<HTMLDivElement | null>(null)
  const inView = useInView(ref, { margin: "0px 0px -10% 0px", once, amount: threshold })

  // Normalize children to an array for staggered reveal
  const items = useMemo(() => {
    const arr = React.Children.toArray(children)
    // If a single non-array child, still animate it
    return arr.length ? arr : [children]
  }, [children])

  return (
    <Tag ref={ref} className={clsx("will-change-transform", className)}>
      {items.map((child, i) => (
        <motion.div
          key={i}
          initial={{ opacity: fromOpacity, y }}
          animate={inView ? { opacity: 1, y: 0 } : { opacity: fromOpacity, y }}
          transition={{ duration, ease, delay: delay + i * stagger }}
          style={{ transformOrigin: "center bottom" }}
        >
          {child}
        </motion.div>
      ))}
    </Tag>
  )
}

export default Reveal
