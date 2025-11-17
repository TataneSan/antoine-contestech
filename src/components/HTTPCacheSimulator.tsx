"use client"
import { useMemo, useState } from 'react'

type Policy = 'public-3600' | 'public-600' | 'no-store' | 'must-revalidate' | 'private-0'

type Result = {
  outcome: 'HIT' | 'VALIDATE_304' | 'MISS'
  reason: string
}

export function HTTPCacheSimulator() {
  const [policy, setPolicy] = useState<Policy>('public-600')
  const [age, setAge] = useState(0) // seconds already cached
  const [hasETag, setHasETag] = useState(true)
  const [clientSendsIfNoneMatch, setClientSendsIfNoneMatch] = useState(true)

  const cfg = useMemo(() => {
    switch (policy) {
      case 'no-store':
        return { noStore: true, maxAge: 0, mustRevalidate: false }
      case 'must-revalidate':
        return { noStore: false, maxAge: 0, mustRevalidate: true }
      case 'private-0':
        return { noStore: false, maxAge: 0, mustRevalidate: false, private: true }
      case 'public-3600':
        return { noStore: false, maxAge: 3600, mustRevalidate: false }
      case 'public-600':
      default:
        return { noStore: false, maxAge: 600, mustRevalidate: false }
    }
  }, [policy])

  const result: Result = useMemo(() => {
    if (cfg.noStore) {
      return { outcome: 'MISS', reason: 'no-store: jamais en cache' }
    }
    if (cfg.maxAge > 0 && age < cfg.maxAge) {
      return { outcome: 'HIT', reason: `frais (< max-age=${cfg.maxAge}s)` }
    }
    if (cfg.mustRevalidate || cfg.maxAge === 0) {
      if (hasETag && clientSendsIfNoneMatch) {
        return { outcome: 'VALIDATE_304', reason: 'revalidation conditionnelle via ETag' }
      }
      return { outcome: 'MISS', reason: 'expiré; pas de condition → 200' }
    }
    // expiré mais réutilisable si heuristique (non simulé ici) → on force revalidation si ETag
    if (hasETag && clientSendsIfNoneMatch) {
      return { outcome: 'VALIDATE_304', reason: 'expiré; If-None-Match → 304' }
    }
    return { outcome: 'MISS', reason: 'expiré; pas de If-None-Match' }
  }, [cfg, age, hasETag, clientSendsIfNoneMatch])

  const pill = (t: string, variant: 'blue' | 'slate' | 'emerald' | 'rose' = 'slate') => (
    <span className={`px-2 py-0.5 rounded-full text-xs border ${
      variant === 'blue' ? 'bg-blue-50 dark:bg-blue-900/20 text-blue-700 dark:text-blue-300 border-blue-200/60 dark:border-blue-800/60'
      : variant === 'emerald' ? 'bg-emerald-50 dark:bg-emerald-900/20 text-emerald-700 dark:text-emerald-300 border-emerald-200/60 dark:border-emerald-800/60'
      : variant === 'rose' ? 'bg-rose-50 dark:bg-rose-900/20 text-rose-700 dark:text-rose-300 border-rose-200/60 dark:border-rose-800/60'
      : 'bg-slate-50 dark:bg-slate-800/60 text-slate-700 dark:text-slate-300 border-slate-200/60 dark:border-slate-700/60'
    }`}>{t}</span>
  )

  return (
    <div className="w-full max-w-2xl rounded-xl border border-slate-200 dark:border-slate-700 bg-white/80 dark:bg-slate-900/60 p-4">
      <div className="text-sm mb-3 text-slate-700 dark:text-slate-200">Simulateur de cache HTTP (navigateur/CDN simple)</div>

      <div className="grid sm:grid-cols-2 gap-4 mb-4">
        <div>
          <div className="text-xs font-medium text-slate-500 dark:text-slate-400 mb-1">Politique de réponse</div>
          <div className="flex flex-wrap gap-2">
            <button className={`px-2 py-1 text-xs rounded border ${policy==='public-600'?'border-blue-500 text-blue-600 dark:text-blue-300 bg-blue-50 dark:bg-blue-900/20':'border-slate-300 dark:border-slate-600'}`} onClick={()=>setPolicy('public-600')}>public, max-age=600</button>
            <button className={`px-2 py-1 text-xs rounded border ${policy==='public-3600'?'border-blue-500 text-blue-600 dark:text-blue-300 bg-blue-50 dark:bg-blue-900/20':'border-slate-300 dark:border-slate-600'}`} onClick={()=>setPolicy('public-3600')}>public, max-age=3600</button>
            <button className={`px-2 py-1 text-xs rounded border ${policy==='must-revalidate'?'border-blue-500 text-blue-600 dark:text-blue-300 bg-blue-50 dark:bg-blue-900/20':'border-slate-300 dark:border-slate-600'}`} onClick={()=>setPolicy('must-revalidate')}>must-revalidate</button>
            <button className={`px-2 py-1 text-xs rounded border ${policy==='no-store'?'border-blue-500 text-blue-600 dark:text-blue-300 bg-blue-50 dark:bg-blue-900/20':'border-slate-300 dark:border-slate-600'}`} onClick={()=>setPolicy('no-store')}>no-store</button>
            <button className={`px-2 py-1 text-xs rounded border ${policy==='private-0'?'border-blue-500 text-blue-600 dark:text-blue-300 bg-blue-50 dark:bg-blue-900/20':'border-slate-300 dark:border-slate-600'}`} onClick={()=>setPolicy('private-0')}>private, max-age=0</button>
          </div>
          <div className="mt-2 flex items-center gap-2 text-xs text-slate-600 dark:text-slate-300">
            {pill(hasETag ? 'ETag présent' : 'Sans ETag', hasETag ? 'emerald' : 'slate')}
            <label className="inline-flex items-center gap-1">
              <input type="checkbox" checked={hasETag} onChange={(e)=>setHasETag(e.target.checked)} />
              <span>Inclure ETag</span>
            </label>
          </div>
        </div>
        <div>
          <div className="text-xs font-medium text-slate-500 dark:text-slate-400 mb-1">État côté cache</div>
          <div className="flex items-center gap-3">
            <input type="range" min={0} max={7200} value={age} onChange={(e)=>setAge(parseInt(e.target.value))} className="w-full" />
            <div className="text-xs w-16 text-right text-slate-600 dark:text-slate-300">{age}s</div>
          </div>
          <div className="mt-2 text-xs text-slate-600 dark:text-slate-300">
            {pill(clientSendsIfNoneMatch ? 'If-None-Match' : 'Pas de condition', clientSendsIfNoneMatch ? 'emerald' : 'slate')}
            <label className="inline-flex items-center gap-1 ml-2">
              <input type="checkbox" checked={clientSendsIfNoneMatch} onChange={(e)=>setClientSendsIfNoneMatch(e.target.checked)} />
              <span>Envoyer If-None-Match</span>
            </label>
          </div>
        </div>
      </div>

      <div className="mt-2 p-3 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50/60 dark:bg-slate-800/40 flex items-center justify-between">
        <div className="text-sm">
          <span className={`font-semibold ${result.outcome==='HIT'?'text-emerald-600 dark:text-emerald-400': result.outcome==='VALIDATE_304'?'text-blue-600 dark:text-blue-400':'text-rose-600 dark:text-rose-400'}`}>{result.outcome}</span>
          <span className="text-slate-600 dark:text-slate-300"> — {result.reason}</span>
        </div>
        <div className="text-[11px] text-slate-500 dark:text-slate-400">
          Règle: no-store → MISS ; frais → HIT ; sinon ETag+If-None-Match → 304 ; à défaut → MISS
        </div>
      </div>
    </div>
  )
}

