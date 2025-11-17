"use client"
import { motion } from 'framer-motion'

type Step = { title: string; caption?: string }
type Props = { steps: Step[]; active?: number; color?: 'blue'|'violet'|'emerald'|'rose' }

const dot: Record<NonNullable<Props['color']>, string> = {
  blue: 'bg-blue-500', violet: 'bg-violet-500', emerald: 'bg-emerald-500', rose: 'bg-rose-500'
}

export function StepRail({ steps, active = 0, color = 'violet' }: Props) {
  return (
    <div className="relative grid sm:grid-cols-[18px_1fr] gap-x-3">
      <div className="relative hidden sm:block">
        <div className="absolute left-2 top-0 bottom-0 w-px bg-slate-200 dark:bg-slate-700" />
      </div>
      <div className="space-y-4">
        {steps.map((s, i) => (
          <div key={i} className="relative">
            <div className="absolute -left-[26px] top-1.5 hidden sm:block">
              <div className={`w-3.5 h-3.5 rounded-full ring-4 ring-white dark:ring-slate-900 ${i<=active ? dot[color] : 'bg-slate-300 dark:bg-slate-600'}`} />
            </div>
            <div className={`rounded-lg border border-slate-200 dark:border-slate-700 bg-white/80 dark:bg-slate-900/60 backdrop-blur p-3 ${i===active ? 'ring-1 ring-offset-0 ring-violet-500/40' : ''}`}>
              <div className="text-sm font-medium text-slate-800 dark:text-slate-100">{s.title}</div>
              {s.caption && <div className="text-xs text-slate-600 dark:text-slate-300 mt-1">{s.caption}</div>}
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}

