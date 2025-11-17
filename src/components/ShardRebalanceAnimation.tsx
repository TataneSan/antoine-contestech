"use client"
import { useState } from 'react'

type ShardNode = {
  id: string
  label: string
  load: number // 0-100
  shards: string[]
  status?: 'normal' | 'hot' | 'new' | 'leaving'
  note?: string
}

type ShardStep = {
  title: string
  description: string
  nodes: ShardNode[]
}

const statusStyles: Record<NonNullable<ShardNode['status']>, { badge: string; text: string }> = {
  normal: { badge: 'bg-slate-200 dark:bg-slate-700 text-slate-700 dark:text-slate-200', text: 'text-slate-600 dark:text-slate-300' },
  hot: { badge: 'bg-rose-100 dark:bg-rose-900/40 text-rose-700 dark:text-rose-200', text: 'text-rose-600 dark:text-rose-200' },
  new: { badge: 'bg-emerald-100 dark:bg-emerald-900/40 text-emerald-700 dark:text-emerald-200', text: 'text-emerald-600 dark:text-emerald-200' },
  leaving: { badge: 'bg-amber-100 dark:bg-amber-900/40 text-amber-700 dark:text-amber-200', text: 'text-amber-600 dark:text-amber-200' },
}

const defaultStyle = { badge: 'bg-slate-200 dark:bg-slate-700 text-slate-700 dark:text-slate-200', text: 'text-slate-500 dark:text-slate-300' }

export function ShardRebalanceAnimation({ steps }: { steps: ShardStep[] }) {
  const [current, setCurrent] = useState(0)
  const step = steps[current]

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap gap-2">
        {steps.map((value, idx) => (
          <button
            key={value.title}
            onClick={() => setCurrent(idx)}
            className={`px-3 py-1 text-sm rounded-full transition-colors ${
              idx === current
                ? 'bg-indigo-600 text-white shadow-sm'
                : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:bg-slate-200 dark:hover:bg-slate-700'
            }`}
          >
            {idx + 1}. {value.title}
          </button>
        ))}
      </div>

      <div className="grid gap-4 md:grid-cols-3">
        {step.nodes.map((node) => {
          const style = node.status ? statusStyles[node.status] : defaultStyle
          return (
            <div
              key={node.id}
              className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-sm p-4 space-y-4"
            >
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="font-semibold text-slate-900 dark:text-slate-100">{node.label}</h3>
                  <p className={`text-xs mt-1 ${style.text}`}>
                    {node.status === 'hot' && 'Hotspot'}
                    {node.status === 'new' && 'Nouvelle réplique'}
                    {node.status === 'leaving' && 'Sortie / drain'}
                    {node.status === 'normal' && 'Stable'}
                    {!node.status && 'Réplique'}
                  </p>
                </div>
                <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${style.badge}`}>
                  {node.load}%
                </span>
              </div>

              <div className="space-y-1">
                <div className="h-2 rounded-full bg-slate-200 dark:bg-slate-800 overflow-hidden">
                  <div
                    className={`h-full rounded-full ${
                      node.load > 80
                        ? 'bg-rose-500'
                        : node.load > 60
                          ? 'bg-amber-500'
                          : 'bg-emerald-500'
                    }`}
                    style={{ width: `${node.load}%` }}
                  />
                </div>
                <div className="flex flex-wrap gap-1 text-xs text-slate-600 dark:text-slate-300">
                  {node.shards.map((shard) => (
                    <span key={shard} className="px-2 py-0.5 rounded-md bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700">
                      {shard}
                    </span>
                  ))}
                </div>
              </div>

              {node.note && <p className="text-xs text-slate-500 leading-relaxed">{node.note}</p>}
            </div>
          )
        })}
      </div>

      <div className="p-4 rounded-lg bg-indigo-50 dark:bg-indigo-900/20 border border-indigo-200/70 dark:border-indigo-900/40">
        <h4 className="font-semibold text-indigo-900 dark:text-indigo-100 mb-1">{step.title}</h4>
        <p className="text-sm text-indigo-800 dark:text-indigo-200 leading-relaxed">{step.description}</p>
      </div>

      <div className="flex flex-wrap gap-3 text-xs text-slate-500">
        <span className="inline-flex items-center gap-2"><span className="w-3 h-3 rounded-full bg-emerald-500"></span>Charge saine</span>
        <span className="inline-flex items-center gap-2"><span className="w-3 h-3 rounded-full bg-amber-500"></span>Surveillance</span>
        <span className="inline-flex items-center gap-2"><span className="w-3 h-3 rounded-full bg-rose-500"></span>Hotspot</span>
        <span className="inline-flex items-center gap-2"><span className="w-3 h-3 rounded-full bg-indigo-500"></span>Nouvelle capacité</span>
      </div>
    </div>
  )
}
