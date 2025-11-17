"use client"
import { useState } from 'react'

type RaftNode = {
  id: string
  label: string
  role: 'follower' | 'candidate' | 'leader'
  term: number
  lastLog?: string
  commitIndex?: number
  votedFor?: string | null
  highlight?: 'match' | 'lagging' | 'new'
  note?: string
}

type RaftStep = {
  title: string
  description: string
  nodes: RaftNode[]
}

const roleStyles: Record<RaftNode['role'], { badge: string; text: string }> = {
  follower: {
    badge: 'bg-slate-200 dark:bg-slate-700 text-slate-800 dark:text-slate-100',
    text: 'text-slate-600 dark:text-slate-300',
  },
  candidate: {
    badge: 'bg-amber-100 dark:bg-amber-900/50 text-amber-700 dark:text-amber-200',
    text: 'text-amber-700 dark:text-amber-200',
  },
  leader: {
    badge: 'bg-emerald-100 dark:bg-emerald-900/50 text-emerald-700 dark:text-emerald-200',
    text: 'text-emerald-700 dark:text-emerald-200',
  },
}

const highlightStyles: Record<NonNullable<RaftNode['highlight']>, string> = {
  match: 'border-emerald-300 dark:border-emerald-700',
  lagging: 'border-rose-300 dark:border-rose-600',
  new: 'border-sky-300 dark:border-sky-600',
}

export function RaftTimelineAnimation({ steps }: { steps: RaftStep[] }) {
  const [current, setCurrent] = useState(0)
  const step = steps[current]

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap gap-2">
        {steps.map((value, index) => (
          <button
            key={value.title}
            onClick={() => setCurrent(index)}
            className={`px-3 py-1 text-sm rounded-full transition-colors ${
              index === current
                ? 'bg-blue-600 text-white shadow-sm'
                : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:bg-slate-200 dark:hover:bg-slate-700'
            }`}
          >
            {index + 1}. {value.title}
          </button>
        ))}
      </div>

      <div className="grid gap-4 md:grid-cols-3">
        {step.nodes.map((node) => {
          const roleStyle = roleStyles[node.role]
          const border = node.highlight ? highlightStyles[node.highlight] : 'border-slate-200 dark:border-slate-800'
          return (
            <div
              key={node.id}
              className={`rounded-xl border ${border} bg-white dark:bg-slate-900 shadow-sm p-4 space-y-4 transition-colors`}
            >
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="font-semibold text-slate-900 dark:text-slate-100">{node.label}</h3>
                  <p className={`text-xs mt-1 ${roleStyle.text}`}>
                    {node.role === 'leader' && 'Leader'}
                    {node.role === 'candidate' && 'Candidat'}
                    {node.role === 'follower' && 'Suiveur'}
                  </p>
                </div>
                <span className={`px-2 py-0.5 rounded-full text-xs font-semibold ${roleStyle.badge}`}>
                  Terme {node.term}
                </span>
              </div>

              <div className="space-y-2 text-xs text-slate-600 dark:text-slate-300">
                {node.lastLog && (
                  <div className="flex items-center justify-between">
                    <span className="font-medium">Dernier log</span>
                    <span>{node.lastLog}</span>
                  </div>
                )}
                {typeof node.commitIndex === 'number' && (
                  <div className="flex items-center justify-between">
                    <span className="font-medium">Commit idx</span>
                    <span>{node.commitIndex}</span>
                  </div>
                )}
                {node.votedFor !== undefined && (
                  <div className="flex items-center justify-between">
                    <span className="font-medium">Vote</span>
                    <span>{node.votedFor ? node.votedFor : '—'}</span>
                  </div>
                )}
              </div>

              {node.note && (
                <p className="text-xs text-slate-500 leading-relaxed">
                  {node.note}
                </p>
              )}
            </div>
          )
        })}
      </div>

      <div className="p-4 bg-blue-50 dark:bg-blue-900/20 border border-blue-200/70 dark:border-blue-800/40 rounded-lg">
        <h4 className="font-semibold text-blue-900 dark:text-blue-100 mb-1">{step.title}</h4>
        <p className="text-sm text-blue-800 dark:text-blue-200 leading-relaxed">{step.description}</p>
      </div>

      <div className="flex flex-wrap gap-3 text-xs text-slate-500">
        <span className="inline-flex items-center gap-2"><span className="w-3 h-3 rounded-full bg-emerald-500"></span>Entrées alignées</span>
        <span className="inline-flex items-center gap-2"><span className="w-3 h-3 rounded-full bg-rose-500"></span>Journal en retard</span>
        <span className="inline-flex items-center gap-2"><span className="w-3 h-3 rounded-full bg-sky-500"></span>Nouveau leader / changement</span>
      </div>
    </div>
  )
}
