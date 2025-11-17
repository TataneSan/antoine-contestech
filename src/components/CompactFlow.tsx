"use client"
import { useEffect, useMemo, useRef, useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'

type Step = {
  title: string
  caption?: string
  from?: string
  to?: string
  icon?: React.ReactNode | string
}

type Props = {
  steps: Step[]
  autoAdvanceMs?: number
  color?: 'blue' | 'violet' | 'emerald' | 'rose'
}

const colorRing: Record<NonNullable<Props['color']>, string> = {
  blue: 'ring-blue-500/40',
  violet: 'ring-violet-500/40',
  emerald: 'ring-emerald-500/40',
  rose: 'ring-rose-500/40',
}

const colorBar: Record<NonNullable<Props['color']>, string> = {
  blue: 'bg-blue-500',
  violet: 'bg-violet-500',
  emerald: 'bg-emerald-500',
  rose: 'bg-rose-500',
}

export function CompactFlow({ steps, autoAdvanceMs = 3200, color = 'blue' }: Props) {
  const [i, setI] = useState(0)
  const refs = useRef<(HTMLElement | null)[]>([])
  const pct = useMemo(() => ((i + 1) / Math.max(1, steps.length)) * 100, [i, steps.length])

  useEffect(() => {
    const el = refs.current[i]
    if (el) el.scrollIntoView({ behavior: 'smooth', inline: 'center', block: 'nearest' })
  }, [i])

  useEffect(() => {
    if (autoAdvanceMs <= 0) return
    const t = setInterval(() => setI((x) => (x + 1) % steps.length), autoAdvanceMs)
    return () => clearInterval(t)
  }, [steps.length, autoAdvanceMs])

  return (
    <div className="w-full">
      {/* Progress bar */}
      <div className="relative h-1.5 rounded-full bg-slate-200 dark:bg-slate-700 overflow-hidden mb-3">
        <motion.div className={`h-full ${colorBar[color]}`} initial={{ width: 0 }} animate={{ width: `${pct}%` }} transition={{ duration: 0.5 }} />
      </div>

      <div className="relative overflow-x-auto no-scrollbar snap-x snap-mandatory flex gap-3 py-1 -mx-1 px-1">
        {steps.map((s, idx) => (
          <motion.button
            type="button"
            key={idx}
            ref={(el) => { refs.current[idx] = el }}
            className={`snap-center shrink-0 text-left rounded-xl border border-slate-200 dark:border-slate-700 bg-white/80 dark:bg-slate-900/60 backdrop-blur px-4 py-3 w-[260px] sm:w-[300px] transition ring-1 ring-transparent focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-transparent ${
              idx === i ? colorRing[color] : ''
            }`}
            onClick={() => setI(idx)}
          >
            <div className="flex items-center gap-2">
              <div className={`w-7 h-7 rounded-full flex items-center justify-center text-xs font-semibold bg-gradient-to-br from-slate-100 to-slate-200 dark:from-slate-700 dark:to-slate-800`}>{
                typeof s.icon === 'string' ? s.icon : s.icon || (idx + 1)
              }</div>
              <div className="text-[13px] font-medium text-slate-800 dark:text-slate-100 truncate">{s.title}</div>
            </div>
            {s.caption && (
              <div className="text-[12px] text-slate-600 dark:text-slate-300 mt-1 line-clamp-3">{s.caption}</div>
            )}
            {(s.from || s.to) && (
              <div className="mt-2 text-[11px] text-slate-500 dark:text-slate-400 flex items-center gap-2">
                {s.from && <span className="px-1.5 py-0.5 rounded bg-slate-100 dark:bg-slate-800">{s.from}</span>}
                {(s.from && s.to) && <span className="text-slate-400">→</span>}
                {s.to && <span className="px-1.5 py-0.5 rounded bg-slate-100 dark:bg-slate-800">{s.to}</span>}
              </div>
            )}
          </motion.button>
        ))}
      </div>

      {/* Legend */}
      <div className="mt-2 flex items-center justify-between">
        <div className="flex gap-1">
          {steps.map((_, idx) => (
            <button
              key={idx}
              aria-label={`Étape ${idx + 1}`}
              className={`h-1.5 w-6 rounded-full transition-colors ${idx === i ? colorBar[color] : 'bg-slate-300 dark:bg-slate-600'}`}
              onClick={() => setI(idx)}
            />
          ))}
        </div>
        <div className="text-xs text-slate-500 dark:text-slate-400">{i + 1}/{steps.length}</div>
      </div>
    </div>
  )
}
