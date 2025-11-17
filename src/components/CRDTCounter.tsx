"use client"
import React, { useMemo, useState } from 'react'

type Node = { id: string; inc: number; dec: number }

export function CRDTCounter() {
  const [nodes, setNodes] = useState<Node[]>([
    { id: 'A', inc: 0, dec: 0 },
    { id: 'B', inc: 0, dec: 0 },
    { id: 'C', inc: 0, dec: 0 },
  ])
  const total = useMemo(() => nodes.reduce((a, n) => a + n.inc - n.dec, 0), [nodes])
  function op(id: string, kind: 'inc'|'dec') {
    setNodes(ns => ns.map(n => n.id === id ? { ...n, [kind]: n[kind] + 1 } as any : n))
  }
  function merge() {
    // G‑Counter/PN‑Counter merge: prendre le max par réplique
    setNodes(ns => {
      const maxes: Record<string, {inc:number;dec:number}> = {}
      for (const n of ns) {
        maxes[n.id] = { inc: n.inc, dec: n.dec }
      }
      return ns.map(n => ({ id: n.id, inc: maxes[n.id].inc, dec: maxes[n.id].dec }))
    })
  }
  return (
    <div className="w-full max-w-xl space-y-2">
      <div className="grid grid-cols-3 gap-2 text-sm">
        {nodes.map(n => (
          <div key={n.id} className="p-2 rounded border border-slate-300 dark:border-slate-700">
            <div className="flex items-center justify-between mb-1"><b>Noeud {n.id}</b>
              <span className="text-xs opacity-70">+{n.inc} / -{n.dec}</span>
            </div>
            <div className="flex gap-2">
              <button className="px-2 py-1 rounded bg-emerald-600 text-white" onClick={()=>op(n.id,'inc')}>inc()</button>
              <button className="px-2 py-1 rounded bg-rose-600 text-white" onClick={()=>op(n.id,'dec')}>dec()</button>
            </div>
          </div>
        ))}
      </div>
      <div className="flex items-center gap-2">
        <button onClick={merge} className="px-3 py-1 text-sm rounded bg-slate-200 dark:bg-slate-700">Merge (max par nœud)</button>
        <div className="text-sm">Valeur PN‑Counter (somme): <b>{total}</b></div>
      </div>
    </div>
  )
}

export default CRDTCounter
