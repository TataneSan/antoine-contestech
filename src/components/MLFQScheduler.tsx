"use client"
import React, { useMemo, useState } from 'react'

type Proc = { id: string; work: number; q: number }

export function MLFQScheduler() {
  const [queues, setQueues] = useState<number[]>([5, 10, 20])
  const [procs, setProcs] = useState<Proc[]>([
    { id: 'A', work: 30, q: 0 },
    { id: 'B', work: 15, q: 0 },
    { id: 'C', work: 50, q: 0 },
  ])
  const running = useMemo(() => procs.find(p => p.work>0), [procs])
  function tick() {
    setProcs(ps => {
      const next = ps.map(p => ({...p}))
      const idx = next.findIndex(p => p.work>0)
      if (idx>=0) {
        const p = next[idx]
        const quantum = queues[p.q] ?? queues[queues.length-1]
        const slice = Math.min(quantum, p.work)
        p.work -= slice
        if (p.work>0) p.q = Math.min(p.q+1, queues.length-1)
        // rotate
        const [cur] = next.splice(idx,1)
        next.push(cur)
      }
      return next
    })
  }
  function reset() {
    setProcs([
      { id: 'A', work: 30, q: 0 },
      { id: 'B', work: 15, q: 0 },
      { id: 'C', work: 50, q: 0 },
    ])
  }
  return (
    <div className="w-full max-w-xl space-y-3">
      <div className="flex items-center gap-2">
        <button onClick={tick} className="px-3 py-1 text-sm rounded bg-emerald-600 text-white">Tick</button>
        <button onClick={reset} className="px-3 py-1 text-sm rounded bg-slate-200 dark:bg-slate-700">Reset</button>
        <div className="text-sm">Quantums: [{queues.join(', ')}]</div>
      </div>
      <div className="space-y-2">
        {procs.map(p => (
          <div key={p.id} className="p-2 rounded border border-slate-300 dark:border-slate-700 text-sm">
            <div className="flex items-center justify-between"><b>Proc {p.id}</b> <span>file {p.q+1} • reste {p.work}</span></div>
            <div className="h-2 bg-slate-200 dark:bg-slate-800 rounded overflow-hidden">
              <div className="h-2 bg-emerald-500" style={{ width: Math.max(0, 100 - p.work) + '%' }} />
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}

export default MLFQScheduler
