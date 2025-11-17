"use client"
import React, { useMemo, useState } from 'react'

function pick<T>(arr: T[], k: number) {
  const a = [...arr]
  const out: T[] = []
  for (let i = 0; i < k && a.length; i++) {
    const j = Math.floor(Math.random() * a.length)
    out.push(a.splice(j, 1)[0])
  }
  return out
}

export function QuorumSimulator() {
  const [N, setN] = useState(5)
  const [W, setW] = useState(3)
  const [R, setR] = useState(3)
  const [down, setDown] = useState<number[]>([])
  const nodes = useMemo(() => Array.from({ length: N }, (_, i) => i), [N])
  const alive = nodes.filter(i => !down.includes(i))
  const overlap = W + R > N
  const canWrite = alive.length >= W
  const canRead = alive.length >= R
  const demo = useMemo(() => {
    if (!canWrite || !canRead) return null
    const writeSet = pick(alive, W)
    const readSet = pick(alive, R)
    const inter = writeSet.filter(x => readSet.includes(x))
    return { writeSet, readSet, inter }
  }, [alive, W, R, canWrite, canRead])

  function toggleDown(i: number) {
    setDown(d => d.includes(i) ? d.filter(x => x!==i) : [...d, i])
  }

  return (
    <div className="w-full max-w-xl space-y-3">
      <div className="grid grid-cols-3 gap-2 text-sm">
        <label>N: <input type="number" value={N} onChange={e=>setN(Math.max(1, Number(e.target.value)||1))} className="w-16 ml-2 px-2 py-1 border rounded" /></label>
        <label>W: <input type="number" value={W} onChange={e=>setW(Math.max(1, Number(e.target.value)||1))} className="w-16 ml-2 px-2 py-1 border rounded" /></label>
        <label>R: <input type="number" value={R} onChange={e=>setR(Math.max(1, Number(e.target.value)||1))} className="w-16 ml-2 px-2 py-1 border rounded" /></label>
      </div>
      <div className="text-xs text-center">Condition de recouvrement forte: W + R &gt; N → lectures voient la dernière écriture validée.</div>
      <div className="flex flex-wrap gap-2 justify-center">
        {nodes.map(i => (
          <button key={i} onClick={()=>toggleDown(i)} className={`w-8 h-8 rounded-full text-xs ${down.includes(i)?'bg-rose-500 text-white':'bg-emerald-500 text-white'}`}>{i}</button>
        ))}
      </div>
      <div className="text-sm text-center">Vivants: {alive.length}/{N} • Écriture: {canWrite? 'possible':'bloquée'} • Lecture: {canRead? 'possible':'bloquée'} • Recouvrement: {overlap? 'oui':'non'}</div>
      {demo && (
        <div className="text-xs text-center">
          Échantillon — W écrit sur: [{demo.writeSet.join(', ')}], R lit sur: [{demo.readSet.join(', ')}], intersection: [{demo.inter.join(', ')}]
        </div>
      )}
    </div>
  )
}

export default QuorumSimulator
