"use client"
import React, { useMemo, useState } from 'react'

export function CAPTriangle() {
  const [partition, setPartition] = useState(true)
  const [choice, setChoice] = useState<'C'|'A'>('C')
  const status = useMemo(() => {
    if (!partition) return 'C+A (pas de partition)'
    return choice === 'C' ? 'C+P (disponibilité dégradée)' : 'A+P (consistance potentiellement faible)'
  }, [partition, choice])
  const width = 360
  const height = 300
  const pts = {
    C: { x: width/2, y: 30 },
    A: { x: 40, y: height-40 },
    P: { x: width-40, y: height-40 },
  }
  const active = new Set<string>([partition ? 'P' : ''])
  if (!partition) { active.add('C'); active.add('A') } else { active.add(choice); active.add('P') }
  return (
    <div className="w-full max-w-xl space-y-3">
      <div className="flex items-center gap-2">
        <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={partition} onChange={e=>setPartition(e.target.checked)} /> Partition réseau</label>
        <div className="flex items-center gap-2 text-sm">
          <button onClick={()=>setChoice('C')} className={`px-2 py-1 rounded ${choice==='C'?'bg-emerald-600 text-white':'bg-slate-200 dark:bg-slate-700'}`} disabled={!partition}>Choisir C</button>
          <button onClick={()=>setChoice('A')} className={`px-2 py-1 rounded ${choice==='A'?'bg-sky-600 text-white':'bg-slate-200 dark:bg-slate-700'}`} disabled={!partition}>Choisir A</button>
        </div>
      </div>
      <svg width={width} height={height} className="block mx-auto">
        <polygon points={`${pts.C.x},${pts.C.y} ${pts.A.x},${pts.A.y} ${pts.P.x},${pts.P.y}`} fill="none" stroke="#94a3b8" strokeWidth={2} />
        {(['C','A','P'] as const).map(k => {
          const p = (pts as any)[k]
          const on = active.has(k)
          const color = k==='C' ? '#10b981' : k==='A' ? '#0ea5e9' : '#f59e0b'
          return (
            <g key={k}>
              <circle cx={p.x} cy={p.y} r={on?10:8} fill={on?color:'#94a3b8'} />
              <text x={p.x} y={p.y-16} textAnchor="middle" fontSize={12} className="fill-[rgb(var(--fg))]">{k}</text>
            </g>
          )
        })}
      </svg>
      <div className="text-sm text-center"><span className="font-medium">État:</span> {status}</div>
    </div>
  )
}

export default CAPTriangle
