"use client"

import React from "react"
import { motion } from "framer-motion"

type Props = {
  children: React.ReactNode
  className?: string
  color?: "blue" | "violet" | "emerald" | "rose" | "slate"
  intensity?: number // 0..1
  rounded?: string // tailwind radius e.g. "rounded-xl"
}

/**
 * PulseGlow
 * - Subtle, looped glow/pulse backdrop for highlighting content blocks.
 * - Purely decorative; does not intercept pointer events.
 * - Designed to be used in MDX without additional imports (mapped via mdx-components).
 *
 * Usage in MDX:
 * <PulseGlow color="emerald">
 *   <ul>...</ul>
 * </PulseGlow>
 */
export function PulseGlow({
  children,
  className = "",
  color = "blue",
  intensity = 0.6,
  rounded = "rounded-xl",
}: Props) {
  const clamp = (n: number, min = 0, max = 1) => Math.max(min, Math.min(max, n))
  const k = clamp(intensity)
  const colorBg: Record<NonNullable<Props["color"]>, string> = {
    blue: "from-blue-400/20 to-blue-500/10",
    violet: "from-violet-400/20 to-violet-500/10",
    emerald: "from-emerald-400/20 to-emerald-500/10",
    rose: "from-rose-400/20 to-rose-500/10",
    slate: "from-slate-400/20 to-slate-500/10",
  }
  const ringColor: Record<NonNullable<Props["color"]>, string> = {
    blue: "ring-blue-400/40",
    violet: "ring-violet-400/40",
    emerald: "ring-emerald-400/40",
    rose: "ring-rose-400/40",
    slate: "ring-slate-400/40",
  }

  return (
    <div className={`relative ${rounded} ${className}`}>
      {/* Pulsing glow background */}
      <motion.div
        aria-hidden
        className={`pointer-events-none absolute -inset-1 ${rounded} bg-gradient-to-br ${colorBg[color]} blur-xl`}
        initial={{ opacity: 0.2 * k, scale: 0.98 }}
        animate={{ opacity: 0.45 * k + 0.1, scale: 1.02 }}
        transition={{ duration: 2.4, repeat: Infinity, repeatType: "mirror", ease: "easeInOut" }}
      />

      {/* Foreground container */}
      <div
        className={`relative ${rounded} ring-1 ${ringColor[color]} bg-white/80 dark:bg-slate-900/60 backdrop-blur p-4`}
      >
        {children}
      </div>
    </div>
  )
}

export default PulseGlow
