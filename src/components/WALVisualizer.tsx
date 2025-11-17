"use client"
import React, { useState } from 'react'

type Entry = { id: number; data: string; flushed: boolean }

export function WALVisualizer() {
  const [log, setLog] = useState<Entry[]>([])
  const [lsn, setLSN] = useState(0)
  const [disk, setDisk] = useState<string[]>([])
  const [data, setData] = useState('x=1')

  function append() {
    setLog(l => [...l, { id: l.length+1, data, flushed: false }])
  }
  function fsync() {
    setLog(l => l.map(e => ({...e, flushed: true})))
    setDisk(d => [...d, ...log.filter(e=>!e.flushed).map(e=>e.data)])
    setLSN(n => n + log.filter(e=>!e.flushed).length)
  }
  return (
    <div className="w-full max-w-xl space-y-2">
      <div className="flex items-center gap-2">
        <input value={data} onChange={e=>setData(e.target.value)} className="px-2 py-1 border rounded text-sm flex-1" />
        <button onClick={append} className="px-3 py-1 text-sm rounded bg-emerald-600 text-white">Append (log)</button>
        <button onClick={fsync} className="px-3 py-1 text-sm rounded bg-sky-600 text-white">fsync (durable)</button>
        <div className="text-xs">LSN: {lsn}</div>
      </div>
      <div className="grid grid-cols-2 gap-2 text-xs">
        <div className="p-2 rounded border border-slate-300 dark:border-slate-700">
          <div className="font-semibold mb-1">Journal (WAL)</div>
          {log.map(e => (
            <div key={e.id} className={`px-2 py-1 rounded mb-1 ${e.flushed?'bg-emerald-100 dark:bg-emerald-900/30':'bg-amber-100 dark:bg-amber-900/30'}`}>{e.id}. {e.data}</div>
          ))}
        </div>
        <div className="p-2 rounded border border-slate-300 dark:border-slate-700">
          <div className="font-semibold mb-1">Disque (après fsync)</div>
          {disk.map((d,i)=>(<div key={i} className="px-2 py-1 rounded mb-1 bg-slate-100 dark:bg-slate-800">{i+1}. {d}</div>))}
        </div>
      </div>
      <div className="text-xs opacity-70">Durabilité: COMMIT = append au journal + fsync. Recovery: rejouer le journal non appliqué.</div>
    </div>
  )
}

export default WALVisualizer
