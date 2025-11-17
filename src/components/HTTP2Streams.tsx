"use client"
import React, { useMemo, useState } from 'react'

type Stream = { id: number; priority: number; bytes: number }

function scheduleWeighted(streams: Stream[], quantum = 16) {
  const total = streams.reduce((a, s) => a + s.priority, 0)
  return streams.map(s => ({ id: s.id, slice: Math.max(1, Math.round((s.priority / total) * quantum)) }))
}

export function HTTP2Streams() {
  const [streams, setStreams] = useState<Stream[]>([
    { id: 1, priority: 12, bytes: 0 },
    { id: 3, priority: 4, bytes: 0 },
    { id: 5, priority: 1, bytes: 0 },
  ])
  const plan = useMemo(() => scheduleWeighted(streams), [streams])
  function tick() {
    setStreams(prev => prev.map(s => ({ ...s, bytes: s.bytes + plan.find(p => p.id === s.id)?.slice! })))
  }
  function bump(id: number, delta: number) {
    setStreams(prev => prev.map(s => (s.id === id ? { ...s, priority: Math.max(1, s.priority + delta) } : s)))
  }
  return (
    <div className="w-full max-w-xl space-y-2">
      <div className="grid grid-cols-3 gap-2 text-xs">
        {streams.map(s => (
          <div key={s.id} className="p-2 rounded border border-slate-300 dark:border-slate-700">
            <div className="flex items-center justify-between">
              <div>Stream #{s.id}</div>
              <div className="flex gap-1">
                <button className="px-2 rounded bg-slate-200 dark:bg-slate-700" onClick={()=>bump(s.id, 1)}>+</button>
                <button className="px-2 rounded bg-slate-200 dark:bg-slate-700" onClick={()=>bump(s.id, -1)}>-</button>
              </div>
            </div>
            <div>prio: {s.priority}</div>
            <div className="h-2 bg-slate-200 dark:bg-slate-800 rounded overflow-hidden">
              <div className="h-2 bg-emerald-500" style={{ width: Math.min(100, s.bytes) + '%' }} />
            </div>
            <div className="text-[10px] opacity-70">plan: {plan.find(p=>p.id===s.id)?.slice}</div>
          </div>
        ))}
      </div>
      <div className="flex items-center gap-2">
        <button onClick={tick} className="px-3 py-1 text-sm rounded bg-emerald-600 text-white">Tick (scheduler)</button>
        <div className="text-xs opacity-70">Partage de bande passante proportionnel au poids (HTTP/2)</div>
      </div>
    </div>
  )
}

export default HTTP2Streams
