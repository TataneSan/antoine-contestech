"use client"
import React, { useMemo, useState } from 'react'

type Node = {
  id: string
  role: 'F'|'C'|'L'
  votedFor?: string
  term: number
  log: number[]
}

function majority(n: number) { return Math.floor(n/2)+1 }

export function RaftStepper() {
  const [nodes, setNodes] = useState<Node[]>([
    { id: 'A', role: 'F', term: 1, log: [1,1] },
    { id: 'B', role: 'F', term: 1, log: [1] },
    { id: 'C', role: 'F', term: 1, log: [1,1] },
  ])
  const [leader, setLeader] = useState<string|undefined>(undefined)
  const [step, setStep] = useState(0)
  const maj = majority(nodes.length)

  function reset() {
    setNodes([
      { id: 'A', role: 'F', term: 1, log: [1,1] },
      { id: 'B', role: 'F', term: 1, log: [1] },
      { id: 'C', role: 'F', term: 1, log: [1,1] },
    ])
    setLeader(undefined)
    setStep(0)
  }

  function next() {
    setStep(s => s+1)
    setNodes(ns => {
      const cur = ns.map(n => ({...n}))
      if (step === 0) {
        for (const n of cur) { n.role = 'C'; n.term += 1; n.votedFor = n.id }
      } else if (step === 1) {
        // Votes: refuse si log moins à jour (longueur comme proxy)
        const votes: Record<string, number> = { A:1, B:1, C:1 }
        for (const voter of cur) {
          for (const cand of cur) {
            if (voter.id === cand.id) continue
            const ok = cand.log.length >= voter.log.length
            if (ok) votes[cand.id] = (votes[cand.id]||0)+1
          }
        }
        const elected = Object.entries(votes).find(([,v]) => v>=maj)?.[0]
        if (elected) { setLeader(elected); for (const n of cur) n.role = n.id===elected?'L':'F' }
      } else if (step === 2 && leader) {
        // AppendEntries d’une commande (terme courant)
        for (const n of cur) if (n.id !== leader) n.log.push(cur.find(x=>x.id===leader)!.term)
      }
      return cur
    })
  }

  const status = useMemo(() => {
    if (step===0) return 'Timeouts → candidats'
    if (step===1) return leader?`Leader élu: ${leader}`:'Candidat élu si majorité'
    if (step===2) return 'Réplication AppendEntries'
    return 'Commit après majorité'
  }, [step, leader])

  return (
    <div className="w-full max-w-xl space-y-3">
      <div className="flex items-center gap-2">
        <button onClick={reset} className="px-2 py-1 text-sm rounded bg-slate-200 dark:bg-slate-700">Reset</button>
        <button onClick={next} className="px-2 py-1 text-sm rounded bg-emerald-600 text-white">Suivant</button>
        <div className="text-sm">{status}</div>
      </div>
      <div className="grid grid-cols-3 gap-2">
        {nodes.map(n => (
          <div key={n.id} className="p-2 rounded border border-slate-300 dark:border-slate-700 text-sm">
            <div className="flex items-center justify-between">
              <b>{n.id}</b>
              <span className={`px-2 py-0.5 rounded text-xs ${n.role==='L'?'bg-amber-500':n.role==='C'?'bg-sky-500':'bg-slate-500'} text-white`}>{n.role}</span>
            </div>
            <div className="text-xs opacity-70">term {n.term}</div>
            <div className="flex gap-1 mt-1">
              {n.log.map((t,i)=>(
                <div key={i} className="w-4 h-4 rounded bg-emerald-500 text-[10px] text-white flex items-center justify-center">{t}</div>
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}

export default RaftStepper
