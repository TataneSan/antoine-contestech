"use client"
import { useEffect, useMemo, useRef, useState } from 'react'
import { buildSearchEntries } from '@/content/catalog'

type Entry = { type: 'module'|'section'|'slides'|'heading'; title: string; moduleId: string; href: string; snippet?: string }

export function Search() {
  const [q, setQ] = useState('')
  const [open, setOpen] = useState(false)
  const [idx, setIdx] = useState(0)
  const inputRef = useRef<HTMLInputElement>(null)
  const entries = useMemo(() => buildSearchEntries() as Entry[], [])
  const [headings, setHeadings] = useState<Entry[]>([])
  useEffect(() => {
    fetch('/search-index.json')
      .then(r => (r.ok ? r.json() : []))
      .then((arr: any[]) => {
        const hs: Entry[] = (arr || []).map(h => ({ type: 'heading', title: h.title, moduleId: h.moduleId, href: h.href, snippet: h.snippet }))
        setHeadings(hs)
      })
      .catch(() => {})
  }, [])
  const results = useMemo(() => {
    const s = q.trim().toLowerCase()
    if (!s) return [] as Entry[]
    const pool = entries.concat(headings)
    const scored = pool
      .map(e => ({ e, score: score(e, s) }))
      .filter(x => x.score > 0)
      .sort((a,b) => b.score - a.score)
      .slice(0, 12)
      .map(x => x.e)
    return scored
  }, [q, entries, headings])

  useEffect(() => { setIdx(0); setOpen(!!q) }, [q])
  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') { e.preventDefault(); inputRef.current?.focus() }
      if (!open) return
      if (e.key === 'ArrowDown') { e.preventDefault(); setIdx(i => Math.min(i+1, Math.max(0, results.length-1))) }
      if (e.key === 'ArrowUp') { e.preventDefault(); setIdx(i => Math.max(i-1, 0)) }
      if (e.key === 'Enter') { const r = results[idx]; if (r) window.location.href = r.href }
      if (e.key === 'Escape') { setOpen(false); setQ('') }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [open, idx, results])

  const listboxId = 'search-results'
  return (
    <div className="relative w-full">
      <div className="relative">
        <input
          suppressHydrationWarning
          ref={inputRef}
          value={q}
          onChange={e=>setQ(e.target.value)}
          onFocus={()=>setOpen(!!q)}
          onBlur={()=> setTimeout(()=>setOpen(false), 150)}
          className="w-full rounded-lg border px-4 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 dark:bg-gray-900 dark:text-gray-100 dark:border-gray-700 pl-10"
          placeholder="Rechercher… (⌘/Ctrl+K)"
          aria-label="Recherche"
          role="combobox"
          aria-expanded={open}
          aria-controls={open ? listboxId : undefined}
          aria-autocomplete="list"
          aria-activedescendant={open && results[idx] ? `${listboxId}-opt-${idx}` : undefined}
        />
        <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
          <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
          </svg>
        </div>
      </div>
      {open && (
        <div className="absolute z-50 mt-2 w-full rounded-xl border bg-white dark:bg-gray-900 border-gray-200 dark:border-gray-700 shadow-xl">
          {results.length>0 ? (
            <>
            <ul id={listboxId} role="listbox" className="max-h-96 overflow-auto text-sm py-2">
              {results.map((r,i) => (
                <li key={r.href} role="option" id={`${listboxId}-opt-${i}`} aria-selected={i===idx}>
                  <a
                    href={r.href}
                    className={`block px-4 py-3 hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors duration-150 ${i===idx?'bg-gray-50 dark:bg-gray-800':''}`}
                    onMouseEnter={()=>setIdx(i)}
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-gray-900 dark:text-gray-100 font-medium">{highlight(r.title, q)}</span>
                      <span className="ml-2 text-xs px-2 py-1 rounded bg-blue-100 dark:bg-blue-900/50 text-blue-800 dark:text-blue-200">
                        {r.type === 'module' && 'Module'}
                        {r.type === 'section' && 'Section'}
                        {r.type === 'slides' && 'Slides'}
                        {r.type === 'heading' && 'Contenu'}
                      </span>
                    </div>
                    <div className="text-xs text-gray-500 dark:text-gray-400 mt-1">{r.moduleId}</div>
                    {r.snippet && (
                      <div className="mt-2 text-xs text-gray-600 dark:text-gray-400 line-clamp-2">{highlight(r.snippet, q)}</div>
                    )}
                  </a>
                </li>
              ))}
            </ul>
            <div className="flex items-center justify-between px-4 py-2 border-t border-gray-200 dark:border-gray-800 text-[11px] text-gray-500 dark:text-gray-400">
              <span>Entrée pour ouvrir • Échap pour fermer</span>
              <span className="flex items-center gap-2">
                <kbd className="px-1.5 py-0.5 rounded border bg-gray-50 dark:bg-gray-800">↑</kbd>
                <kbd className="px-1.5 py-0.5 rounded border bg-gray-50 dark:bg-gray-800">↓</kbd>
                <span className="opacity-80">naviguer</span>
              </span>
            </div>
            </>
          ) : (
            <div className="px-4 py-6 text-center text-sm text-gray-500 dark:text-gray-400">
              <svg xmlns="http://www.w3.org/2000/svg" className="h-12 w-12 mx-auto text-gray-300 dark:text-gray-600 mb-2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9.172 16.172a4 4 0 015.656 0M9 10h.01M15 10h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
              Aucun résultat trouvé
            </div>
          )}
        </div>
      )}
    </div>
  )
}

function score(e: Entry, s: string) {
  const t = e.title.toLowerCase()
  const m = e.moduleId.toLowerCase()
  let sc = 0
  if (t.includes(s)) sc += 3
  if (m.includes(s)) sc += 1
  const parts = s.split(/[\s\-_/]+/).filter(Boolean)
  for (const p of parts) {
    if (t.includes(p)) sc += 1
    if (m.includes(p)) sc += 0.5
  }
  return sc
}

function highlight(text: string, query: string) {
  const s = query.trim().toLowerCase()
  if (!s) return text
  const parts = s.split(/[\s\-_/]+/).filter(Boolean)
  if (!parts.length) return text
  const ranges: [number, number][] = []
  const lower = text.toLowerCase()
  for (const p of parts) {
    let i = 0
    while (i < lower.length) {
      const at = lower.indexOf(p, i)
      if (at === -1) break
      ranges.push([at, at + p.length])
      i = at + p.length
    }
  }
  if (!ranges.length) return text
  ranges.sort((a,b)=>a[0]-b[0])
  const merged: [number, number][] = []
  for (const r of ranges) {
    const last = merged[merged.length-1]
    if (!last || r[0] > last[1]) merged.push(r)
    else last[1] = Math.max(last[1], r[1])
  }
  const out: any[] = []
  let pos = 0
  merged.forEach(([a,b], idx) => {
    if (pos < a) out.push(text.slice(pos, a))
    out.push(<mark key={idx} className="bg-yellow-200 dark:bg-yellow-800 text-inherit px-1 rounded">{text.slice(a,b)}</mark>)
    pos = b
  })
  if (pos < text.length) out.push(text.slice(pos))
  return out
}
