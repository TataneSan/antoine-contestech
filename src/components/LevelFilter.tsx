"use client"
import { useState } from 'react'
import { FeatureCard } from '@/components/FeatureCard'

type Item = { id: string; title: string; level: 'L1'|'L2'|'L3' }

function IconFor(id: string) {
  const base = 'h-6 w-6'
  switch (id) {
    case 'algo-pensee-computationnelle':
    case 'algo-avances':
      return (
        <svg xmlns="http://www.w3.org/2000/svg" className={base} fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 20l4-16m4 4l4 4-4 4M6 16l-4-4 4-4" />
        </svg>
      )
    case 'structures-donnees':
      return (
        <svg xmlns="http://www.w3.org/2000/svg" className={base} fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 7v10c0 2.21 3.582 4 8 4s8-1.79 8-4V7M4 7c0 2.21 3.582 4 8 4s8-1.79 8-4M4 7c0-2.21 3.582-4 8-4s8 1.79 8 4" />
        </svg>
      )
    case 'bases-sql':
      return (
        <svg xmlns="http://www.w3.org/2000/svg" className={base} fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 7v10c0 2.21 3.582 4 8 4s8-1.79 8-4V7M4 7c0 2.21 3.582 4 8 4s8-1.79 8-4M4 7c0-2.21 3.582-4 8-4s8 1.79 8 4" />
        </svg>
      )
    case 'prog-python':
      return (
        <svg xmlns="http://www.w3.org/2000/svg" className={base} fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 7h6m0 10v-3m-3 3h.01M9 17h.01M9 14h.01M12 14h.01M15 11h.01M12 11h.01M9 11h.01M7 21h10a2 2 0 002-2V5a2 2 0 00-2-2H7a2 2 0 00-2 2v14a2 2 0 002 2z" />
        </svg>
      )
    default:
      return (
        <svg xmlns="http://www.w3.org/2000/svg" className={base} fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
        </svg>
      )
  }
}

export function LevelFilter({ items }: { items: Item[] }) {
  const [level, setLevel] = useState<'ALL'|'L1'|'L2'|'L3'>('ALL')
  const levels: ('ALL'|'L1'|'L2'|'L3')[] = ['ALL','L1','L2','L3']
  const filtered = level === 'ALL' ? items : items.filter(i => i.level === level)
  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-center gap-2">
        {levels.map(l => (
          <button
            key={l}
            onClick={() => setLevel(l)}
            className={`px-3 py-1.5 rounded-lg text-sm border ${level===l?'bg-blue-600 text-white border-blue-600':'border-slate-300 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800'}`}
            aria-pressed={level===l}
          >
            {l === 'ALL' ? 'Tous' : l}
          </button>
        ))}
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filtered.map((m) => (
          <FeatureCard
            key={m.id}
            title={m.title}
            description={`Module ${m.level}`}
            icon={IconFor(m.id)}
            href={`/modules/${m.id}`}
            badge={m.level}
            badgeClassName={m.level==='L1'?'bg-blue-100 text-blue-700 dark:bg-blue-900/40 dark:text-blue-200':m.level==='L2'?'bg-violet-100 text-violet-700 dark:bg-violet-900/40 dark:text-violet-200':'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/40 dark:text-emerald-200'}
          />
        ))}
      </div>
    </div>
  )
}
