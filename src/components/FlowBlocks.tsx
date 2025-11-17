"use client"
import { HTMLAttributes } from 'react'
import clsx from 'clsx'
import { motion } from 'framer-motion'

type Step = { title: string; caption?: string; icon?: React.ReactNode | string }
type Props = HTMLAttributes<HTMLDivElement> & {
  steps: Step[]
  color?: 'blue'|'violet'|'emerald'|'rose'
}

const accent: Record<NonNullable<Props['color']>, string> = {
  blue: 'from-blue-50/70 to-sky-50/50 dark:from-blue-900/20 dark:to-slate-900/40',
  violet: 'from-violet-50/70 to-fuchsia-50/50 dark:from-violet-900/20 dark:to-slate-900/40',
  emerald: 'from-emerald-50/70 to-teal-50/50 dark:from-emerald-900/20 dark:to-slate-900/40',
  rose: 'from-rose-50/70 to-orange-50/50 dark:from-rose-900/20 dark:to-slate-900/40',
}

export function FlowBlocks({ steps, className, color='violet', ...rest }: Props) {
  return (
    <div className={clsx('relative', className)} {...rest}>
      <div className="space-y-4">
        {steps.map((s, i) => (
          <div key={i} className="relative">
            {i > 0 && (
              <div className="absolute -top-3 left-1/2 -translate-x-1/2" aria-hidden>
                <svg width="18" height="18" viewBox="0 0 18 18" className="text-slate-300 dark:text-slate-600">
                  <path d="M9 0v14" stroke="currentColor" strokeWidth="2" />
                  <path d="M4 10l5 5 5-5" fill="currentColor" />
                </svg>
              </div>
            )}
            <motion.div
              initial={{ opacity: 0, y: 8 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.2 }}
              transition={{ duration: 0.35, ease: 'easeOut' }}
              className={clsx(
                'rounded-lg border border-slate-200 dark:border-slate-700 bg-gradient-to-br',
                'p-3 shadow-sm hover:shadow transition-shadow',
                accent[color],
              )}
            >
              <div className="flex items-center gap-2">
                <div className="w-6 h-6 rounded-full bg-slate-100 dark:bg-slate-800 text-[11px] font-semibold flex items-center justify-center text-slate-700 dark:text-slate-200">
                  {typeof s.icon === 'string' ? s.icon : s.icon ?? i + 1}
                </div>
                <div className="text-sm font-medium text-slate-800 dark:text-slate-100">{s.title}</div>
              </div>
              {s.caption && <div className="mt-1 text-xs text-slate-700 dark:text-slate-300 leading-relaxed">{s.caption}</div>}
            </motion.div>
          </div>
        ))}
      </div>
    </div>
  )}
