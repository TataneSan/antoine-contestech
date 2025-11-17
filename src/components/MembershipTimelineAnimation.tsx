"use client"
import { useState } from 'react'

type MembershipStatus = 'alive' | 'suspect' | 'confirmed' | 'unreachable'

type MembershipNode = {
  id: string
  label: string
  status: MembershipStatus
  heartbeatSeq: number
  lastSeenMs: number
  note?: string
}

type MembershipStep = {
  title: string
  description: string
  nodes: MembershipNode[]
}

const statusConfig: Record<MembershipStatus, { badge: string; text: string; label: string }> = {
  alive: {
    badge: 'bg-emerald-100 dark:bg-emerald-900/40 text-emerald-700 dark:text-emerald-200',
    text: 'text-emerald-700 dark:text-emerald-200',
    label: 'Alive',
  },
  suspect: {
    badge: 'bg-amber-100 dark:bg-amber-900/40 text-amber-700 dark:text-amber-200',
    text: 'text-amber-700 dark:text-amber-200',
    label: 'Suspect',
  },
  confirmed: {
    badge: 'bg-rose-100 dark:bg-rose-900/40 text-rose-700 dark:text-rose-200',
    text: 'text-rose-700 dark:text-rose-200',
    label: 'Down',
  },
  unreachable: {
    badge: 'bg-sky-100 dark:bg-sky-900/40 text-sky-700 dark:text-sky-200',
    text: 'text-sky-700 dark:text-sky-200',
    label: 'Unreachable',
  },
}

export function MembershipTimelineAnimation({ steps }: { steps: MembershipStep[] }) {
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
                ? 'bg-purple-600 text-white shadow-sm'
                : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:bg-slate-200 dark:hover:bg-slate-700'
            }`}
          >
            {index + 1}. {value.title}
          </button>
        ))}
      </div>

      <div className="grid gap-4 md:grid-cols-4">
        {step.nodes.map((node) => {
          const config = statusConfig[node.status]
          return (
            <div
              key={node.id}
              className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-sm p-4 space-y-3"
            >
              <div className="flex items-center justify-between">
                <h3 className="font-semibold text-slate-900 dark:text-slate-100">{node.label}</h3>
                <span className={`px-2 py-0.5 rounded-full text-xs font-semibold ${config.badge}`}>
                  {config.label}
                </span>
              </div>
              <div className={`text-xs ${config.text} space-y-1`}
              >
                <div className="flex items-center justify-between">
                  <span className="font-medium">HB seq</span>
                  <span>{node.heartbeatSeq}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="font-medium">Dernier seen</span>
                  <span>{node.lastSeenMs} ms</span>
                </div>
              </div>
              {node.note && (
                <p className="text-xs text-slate-500 dark:text-slate-300 leading-relaxed">
                  {node.note}
                </p>
              )}
            </div>
          )
        })}
      </div>

      <div className="p-4 rounded-lg bg-purple-50 dark:bg-purple-900/20 border border-purple-200/60 dark:border-purple-900/40">
        <h4 className="font-semibold text-purple-900 dark:text-purple-100 mb-1">{step.title}</h4>
        <p className="text-sm text-purple-800 dark:text-purple-200 leading-relaxed">{step.description}</p>
      </div>

      <div className="flex flex-wrap gap-3 text-xs text-slate-500">
        <span className="inline-flex items-center gap-2"><span className="w-3 h-3 rounded-full bg-emerald-500"></span>Alive</span>
        <span className="inline-flex items-center gap-2"><span className="w-3 h-3 rounded-full bg-amber-500"></span>Suspect</span>
        <span className="inline-flex items-center gap-2"><span className="w-3 h-3 rounded-full bg-rose-500"></span>Down</span>
        <span className="inline-flex items-center gap-2"><span className="w-3 h-3 rounded-full bg-sky-500"></span>Unreachable</span>
      </div>
    </div>
  )
}
