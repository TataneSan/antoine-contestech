"use client"
import React, { useMemo, useState } from 'react'

export function GossipVisualizer() {
  const [n, setN] = useState(6)
  const [round, setRound] = useState(0)
  const [infected, setInfected] = useState<Set<number>>(new Set([0]))
  const peers = useMemo(() => Array.from({ length: n }, (_, i) => i), [n])

  function step() {
    setRound(r => r+1)
    setInfected(prev => {
      const next = new Set(prev)
      for (const i of prev) {
        const j = Math.floor(Math.random() * n)
        next.add(j)
      }
      return next
    })
  }

  function reset() {
    setRound(0)
    setInfected(new Set([0]))
  }

  return (
    <div className="w-full max-w-xl space-y-2">
      <div className="flex items-center gap-2">
        <label className="text-sm">Noeuds: <input type="number" value={n} onChange={e=>setN(Math.max(2, Number(e.target.value)||2))} className="w-16 ml-2 px-2 py-1 border rounded" /></label>
        <button onClick={step} className="px-3 py-1 text-sm rounded bg-emerald-600 text-white">Round +1</button>
        <button onClick={reset} className="px-3 py-1 text-sm rounded bg-slate-200 dark:bg-slate-700">Reset</button>
        <div className="text-sm">Ronds: {round} • Couverture: {Math.round(infected.size/n*100)}%</div>
      </div>
      <div className="flex flex-wrap gap-2 justify-center">
        {peers.map(i => (
          <div key={i} className={`w-8 h-8 rounded-full text-xs flex items-center justify-center ${infected.has(i)?'bg-emerald-500 text-white':'bg-slate-300 dark:bg-slate-700'}`}>{i}</div>
        ))}
      </div>
    </div>
  )
}

export default GossipVisualizer
