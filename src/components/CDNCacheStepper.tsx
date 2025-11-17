"use client"
/* eslint-disable react/no-unescaped-entities */
import React, { useMemo, useState } from 'react'

type State = 'MISS'|'REVALIDATE'|'HIT'

export function CDNCacheStepper() {
  const [ttl, setTTL] = useState(60)
  const [age, setAge] = useState(0)
  const [etag, setETag] = useState('v1')
  const state: State = useMemo(() => (age===0? 'MISS' : age<ttl ? 'HIT' : 'REVALIDATE'), [age, ttl])
  function next() {
    if (state==='MISS') setAge(1)
    else if (state==='HIT') setAge(a=>a+10)
    else { setETag(e=>e); setAge(1) }
  }
  function bumpVersion() { setETag(e => e==='v1'?'v2': 'v1'); setAge(0) }
  return (
    <div className="w-full max-w-xl space-y-3">
      <div className="flex items-center gap-2">
        <label className="text-sm">TTL: <input type="number" value={ttl} onChange={e=>setTTL(Math.max(1, Number(e.target.value)||1))} className="w-16 ml-2 px-2 py-1 border rounded" /></label>
        <button onClick={next} className="px-3 py-1 text-sm rounded bg-emerald-600 text-white">Step</button>
        <button onClick={bumpVersion} className="px-3 py-1 text-sm rounded bg-sky-600 text-white">Changer version</button>
        <div className="text-sm">Age={age}s • État={state}</div>
      </div>
      <div className="grid grid-cols-3 gap-2 text-xs">
        <div className={`p-2 rounded ${state==='MISS'?'bg-rose-100 dark:bg-rose-900/30':''}`}>
          <div className="font-semibold">MISS</div>
          <div>200 + Cache-Control: max-age={ttl}, ETag « {etag} »</div>
        </div>
        <div className={`p-2 rounded ${state==='REVALIDATE'?'bg-amber-100 dark:bg-amber-900/30':''}`}>
          <div className="font-semibold">REVALIDATE</div>
          <div>GET If-None-Match: « {etag} » → 304 ou 200 nouvelle version</div>
        </div>
        <div className={`p-2 rounded ${state==='HIT'?'bg-emerald-100 dark:bg-emerald-900/30':''}`}>
          <div className="font-semibold">HIT</div>
          <div>Servi depuis CDN (Age={age}s)</div>
        </div>
      </div>
    </div>
  )
}

export default CDNCacheStepper
