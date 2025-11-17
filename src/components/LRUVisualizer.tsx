"use client"
import { useEffect, useMemo, useState } from 'react'

type Props = {
  capacity?: number
  sequence?: (string | number)[]
  autoPlayMs?: number
}

type Entry<T> = { key: T; recent: number }

export function LRUVisualizer({ capacity = 3, sequence = [1,2,3,2,4,1,5,2,3,4,5], autoPlayMs = 0 }: Props) {
  const [cache, setCache] = useState<Entry<any>[]>([])
  const [idx, setIdx] = useState(0)
  const [hits, setHits] = useState(0)
  const [misses, setMisses] = useState(0)
  const now = useMemo(() => Date.now(), [idx])

  const step = () => {
    const key = sequence[idx]
    if (key === undefined) return
    setIdx((i) => Math.min(i + 1, sequence.length))
    setCache((cur) => {
      const i = cur.findIndex((e) => e.key === key)
      const time = Date.now()
      if (i >= 0) {
        // Hit: remonter en tête
        const copy = [...cur]
        const [e] = copy.splice(i, 1)
        copy.unshift({ key: e.key, recent: time })
        setHits((h) => h + 1)
        return copy
      } else {
        // Miss: insérer en tête ; éviction si plein
        const next = [{ key, recent: time }, ...cur]
        if (next.length > capacity) next.pop()
        setMisses((m) => m + 1)
        return next
      }
    })
  }

  const reset = () => {
    setCache([]); setIdx(0); setHits(0); setMisses(0)
  }

  useEffect(() => {
    if (autoPlayMs <= 0) return
    const t = setInterval(() => {
      if (idx < sequence.length) step()
    }, autoPlayMs)
    return () => clearInterval(t)
  }, [idx, sequence, autoPlayMs])

  const nextKey = sequence[idx]

  return (
    <div className="w-full max-w-xl rounded-xl border border-slate-200 dark:border-slate-700 bg-white/80 dark:bg-slate-900/60 p-4">
      <div className="flex items-center justify-between mb-3">
        <div className="text-sm text-slate-600 dark:text-slate-300">LRU — capacité {capacity} — séquence: <code>[{sequence.join(', ')}]</code></div>
        <div className="flex gap-2">
          <button className="px-2 py-1 text-xs rounded border border-slate-300 dark:border-slate-600" onClick={step} disabled={idx>=sequence.length}>Suivant</button>
          <button className="px-2 py-1 text-xs rounded border border-slate-300 dark:border-slate-600" onClick={reset}>Réinitialiser</button>
        </div>
      </div>

      <div className="flex gap-2 mb-2">
        <div className="text-xs px-2 py-1 rounded bg-emerald-50 dark:bg-emerald-900/20 text-emerald-700 dark:text-emerald-300">Hits: {hits}</div>
        <div className="text-xs px-2 py-1 rounded bg-rose-50 dark:bg-rose-900/20 text-rose-700 dark:text-rose-300">Misses: {misses}</div>
        {nextKey !== undefined && (
          <div className="text-xs px-2 py-1 rounded bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300">Prochain: {String(nextKey)}</div>
        )}
      </div>

      <div className="text-xs text-slate-500 dark:text-slate-400 mb-1">Plus à gauche = plus récent</div>
      <div className="flex gap-2">
        {cache.map((e, i) => (
          <div key={String(e.key)} className={`min-w-[52px] rounded-lg border px-3 py-2 text-center text-sm ${i===0 ? 'border-blue-400 bg-blue-50 dark:bg-blue-900/20' : 'border-slate-300 dark:border-slate-600 bg-white/40 dark:bg-slate-900/40'}`}>
            {String(e.key)}
          </div>
        ))}
        {cache.length < capacity && Array.from({ length: capacity - cache.length }).map((_,i) => (
          <div key={i} className="min-w-[52px] rounded-lg border border-dashed border-slate-300 dark:border-slate-600 px-3 py-2 text-center text-sm text-slate-400">vide</div>
        ))}
      </div>
    </div>
  )}

