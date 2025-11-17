"use client"
import { useState } from 'react'

type ReplicaLogEntry = {
  id: string
  label: string
  state?: 'pending' | 'committed' | 'conflict' | 'repair'
}

type ReplicaState = {
  id: string
  title: string
  log: ReplicaLogEntry[]
  note?: string
}

type ReplicaStep = {
  title: string
  description: string
  replicas: ReplicaState[]
}

const stateStyles: Record<NonNullable<ReplicaLogEntry['state']>, { bg: string; text: string; border: string }> = {
  pending: {
    bg: 'bg-amber-50 dark:bg-amber-900/30',
    text: 'text-amber-800 dark:text-amber-200',
    border: 'border-amber-200 dark:border-amber-700',
  },
  committed: {
    bg: 'bg-emerald-50 dark:bg-emerald-900/30',
    text: 'text-emerald-800 dark:text-emerald-200',
    border: 'border-emerald-200 dark:border-emerald-700',
  },
  conflict: {
    bg: 'bg-rose-50 dark:bg-rose-900/30',
    text: 'text-rose-800 dark:text-rose-200',
    border: 'border-rose-200 dark:border-rose-700',
  },
  repair: {
    bg: 'bg-sky-50 dark:bg-sky-900/30',
    text: 'text-sky-800 dark:text-sky-200',
    border: 'border-sky-200 dark:border-sky-700',
  },
}

export function ReplicaTimelineAnimation({ steps }: { steps: ReplicaStep[] }) {
  const [current, setCurrent] = useState(0)
  const step = steps[current]

  return (
    <div className="space-y-4">
      <div className="flex gap-2 flex-wrap">
        {steps.map((value, index) => (
          <button
            key={value.title}
            onClick={() => setCurrent(index)}
            className={`px-3 py-1 text-sm rounded-full transition-colors ${
              index === current
                ? 'bg-violet-600 text-white shadow-sm'
                : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:bg-slate-200 dark:hover:bg-slate-700'
            }`}
          >
            {index + 1}. {value.title}
          </button>
        ))}
      </div>

      <div className="grid gap-4 md:grid-cols-3">
        {step.replicas.map((replica) => (
          <div
            key={replica.id}
            className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-sm p-4 space-y-3"
          >
            <div className="flex items-center justify-between">
              <h3 className="font-semibold text-slate-800 dark:text-slate-100">{replica.title}</h3>
              <span className="text-xs text-slate-500">Réplique</span>
            </div>
            <div className="space-y-2">
              {replica.log.map((entry) => {
                const style = entry.state ? stateStyles[entry.state] : {
                  bg: 'bg-slate-100 dark:bg-slate-800',
                  text: 'text-slate-700 dark:text-slate-200',
                  border: 'border-transparent',
                }
                return (
                  <div
                    key={entry.id}
                    className={`rounded-lg border px-3 py-2 text-sm font-medium ${style.bg} ${style.text} ${style.border}`}
                  >
                    {entry.label}
                  </div>
                )
              })}
            </div>
            {replica.note && (
              <p className="text-xs text-slate-500 leading-relaxed">
                {replica.note}
              </p>
            )}
          </div>
        ))}
      </div>

      <div className="p-4 bg-violet-50 dark:bg-violet-900/20 border border-violet-200/70 dark:border-violet-900/40 rounded-lg">
        <h4 className="font-semibold text-violet-900 dark:text-violet-100 mb-1">{step.title}</h4>
        <p className="text-sm text-violet-800 dark:text-violet-200 leading-relaxed">{step.description}</p>
      </div>

      <div className="flex flex-wrap gap-3 text-xs text-slate-500">
        <span className="inline-flex items-center gap-2"><span className="w-3 h-3 rounded-full bg-emerald-500"></span>Committed</span>
        <span className="inline-flex items-center gap-2"><span className="w-3 h-3 rounded-full bg-amber-500"></span>Pending</span>
        <span className="inline-flex items-center gap-2"><span className="w-3 h-3 rounded-full bg-rose-500"></span>Conflit détecté</span>
        <span className="inline-flex items-center gap-2"><span className="w-3 h-3 rounded-full bg-sky-500"></span>Réparation / read-repair</span>
      </div>
    </div>
  )
}
