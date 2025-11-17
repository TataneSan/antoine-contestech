"use client"
import React, { useMemo, useState } from 'react'

function djb2(s: string) { let h=5381; for (let i=0;i<s.length;i++) h=((h<<5)+h)+s.charCodeAt(i); return h>>>0 }
function sdbm(s: string) { let h=0; for (let i=0;i<s.length;i++) h=s.charCodeAt(i)+ (h<<6)+ (h<<16) - h; return h>>>0 }

export function BloomFilter({ m=64, k=3 }: { m?: number; k?: number }) {
  const [bits, setBits] = useState<Uint8Array>(()=>new Uint8Array(m))
  const [value, setValue] = useState('alice')
  const [items, setItems] = useState<string[]>([])

  function idxs(s: string) {
    const h1 = djb2(s), h2 = sdbm(s)
    const out: number[] = []
    for (let i=0;i<k;i++) out.push((h1 + i*h2) % m)
    return out
  }
  function add(s: string) {
    const b = new Uint8Array(bits)
    for (const i of idxs(s)) b[i]=1
    setBits(b)
    setItems(it=>[...it, s])
  }
  function has(s: string) {
    return idxs(s).every(i => bits[i])
  }
  const prob = useMemo(()=>{
    const n = items.length
    const p = Math.pow(1 - Math.exp(-k*n/m), k)
    return isNaN(p)?0:p
  }, [items.length, k, m])

  return (
    <div className="w-full max-w-xl space-y-2">
      <div className="flex items-center gap-2">
        <input value={value} onChange={e=>setValue(e.target.value)} className="px-2 py-1 border rounded text-sm flex-1" />
        <button onClick={()=>add(value)} className="px-3 py-1 text-sm rounded bg-emerald-600 text-white">Ajouter</button>
        <span className="text-xs">Présent ? {has(value)?'peut‑être':'non'}</span>
      </div>
      <div className="grid grid-cols-16 gap-[2px]">
        {Array.from({length:m}, (_,i)=> (
          <div key={i} className={`h-4 ${bits[i]?'bg-emerald-500':'bg-slate-300 dark:bg-slate-700'}`} />
        ))}
      </div>
      <div className="text-xs opacity-70">Faux positifs estimés: {Math.round(prob*100)}% (m={m}, k={k}, n={items.length})</div>
    </div>
  )
}

export default BloomFilter
