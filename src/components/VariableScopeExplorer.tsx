"use client"
import { useEffect, useMemo, useState } from 'react'

type Scope = 'Local' | 'Enclosing' | 'Global' | 'Builtins'

export function VariableScopeExplorer() {
  const [varName, setVarName] = useState<'x' | 'len'>('x')
  const [localX, setLocalX] = useState(true)
  const [enclosingX, setEnclosingX] = useState(false)
  const [globalX, setGlobalX] = useState(true)
  const [step, setStep] = useState(0) // 0=L, 1=E, 2=G, 3=B
  const [isPlaying, setIsPlaying] = useState(false)
  const [speed, setSpeed] = useState(1200)

  const scopes: Scope[] = ['Local', 'Enclosing', 'Global', 'Builtins']

  useEffect(() => {
    if (!isPlaying) return
    const t = setInterval(() => setStep(s => (s + 1) % 4), speed)
    return () => clearInterval(t)
  }, [isPlaying, speed])

  // Résolution LEGB
  const found = useMemo(() => {
    if (varName === 'len') return 'Builtins' as Scope
    if (localX) return 'Local' as Scope
    if (enclosingX) return 'Enclosing' as Scope
    if (globalX) return 'Global' as Scope
    return undefined
  }, [varName, localX, enclosingX, globalX])

  const valueFor = (scope: Scope) => {
    if (varName === 'len') return scope === 'Builtins' ? 'function len(...)' : ''
    if (scope === 'Local' && localX) return '"local"'
    if (scope === 'Enclosing' && enclosingX) return '"enclosing"'
    if (scope === 'Global' && globalX) return '"global"'
    if (scope === 'Builtins') return ''
    return ''
  }

  const codeLines = useMemo(() => {
    // code pseudo‑Python adapté selon varName et présence
    if (varName === 'len') {
      return [
        'def inner():',
        '    print(len([1,2,3]))  # cherche dans Builtins',
        'inner()'
      ]
    }
    const encl = enclosingX ? '    x = "enclosing"' : '    # (pas de x ici)'
    const loc = localX ? '        x = "local"' : '        # (pas de x local)'
    return [
      'x = "global"  # Global',
      'def outer():',
      encl,
      '    def inner():',
      loc,
      '        print(x)  # LEGB',
      '    inner()',
      'outer()'
    ]
  }, [varName, localX, enclosingX])

  const highlightFor = (scope: Scope) => (scopes[step] === scope ? 'ring-2 ring-blue-500/60' : 'ring-0')
  const isResolvedHere = (scope: Scope) => found === scope

  const reset = () => { setStep(0); setIsPlaying(false) }

  return (
    <div className="space-y-4 p-4 bg-white dark:bg-slate-800 rounded-lg border border-slate-200 dark:border-slate-700 shadow-sm w-full overflow-hidden">
      {/* Contrôles */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <label className="text-sm text-slate-700 dark:text-slate-200">Nom:</label>
          <select
            value={varName}
            onChange={e => { setVarName(e.target.value as 'x'|'len'); reset() }}
            className="px-2 py-1.5 rounded-md border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-700 text-slate-900 dark:text-slate-100"
          >
            <option value="x">x</option>
            <option value="len">len</option>
          </select>
        </div>
        {varName === 'x' && (
          <div className="flex flex-wrap items-center gap-3 text-sm">
            <label className="flex items-center gap-1"><input type="checkbox" checked={localX} onChange={e=>{ setLocalX(e.target.checked); reset() }} /> Local</label>
            <label className="flex items-center gap-1"><input type="checkbox" checked={enclosingX} onChange={e=>{ setEnclosingX(e.target.checked); reset() }} /> Enclosing</label>
            <label className="flex items-center gap-1"><input type="checkbox" checked={globalX} onChange={e=>{ setGlobalX(e.target.checked); reset() }} /> Global</label>
            <span className="text-slate-500 dark:text-slate-400">Builtins: <code className="font-mono">len</code> seulement</span>
          </div>
        )}
        <div className="flex items-center gap-2">
          <button onClick={()=>setIsPlaying(p=>!p)} className="px-3 py-1.5 rounded-md bg-blue-600 text-white">
            {isPlaying ? 'Pause' : 'Lecture'}
          </button>
          <button onClick={reset} className="px-3 py-1.5 rounded-md bg-slate-100 dark:bg-slate-700">Reset</button>
          <div className="flex items-center gap-2 text-xs text-slate-600 dark:text-slate-400">
            <span>Vitesse</span>
            <input type="range" min={500} max={3000} step={100} value={speed} onChange={e=>setSpeed(parseInt(e.target.value)||1200)} />
          </div>
        </div>
      </div>

      {/* Schéma des portées */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        {scopes.map((sc) => (
          <div key={sc} className={`rounded-md border border-slate-200 dark:border-slate-700 bg-slate-50/80 dark:bg-slate-900/40 px-3 py-2 ${highlightFor(sc)}`}>
            <div className="text-[12px] font-medium text-slate-700 dark:text-slate-200 flex items-center justify-between">
              <span>{sc}</span>
              {isResolvedHere(sc) && <span className="text-emerald-600 dark:text-emerald-400 text-[11px]">✓ trouvé</span>}
            </div>
            <div className="mt-1 text-[12px] text-slate-600 dark:text-slate-300 min-h-[18px]">
              {valueFor(sc) || <span className="opacity-60">(non défini)</span>}
            </div>
          </div>
        ))}
      </div>

      {/* Code illustratif */}
      <div className="rounded-md border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 overflow-hidden">
        <div className="px-3 py-2 text-xs text-slate-600 dark:text-slate-400">Pseudo‑code (LEGB)</div>
        <pre className="px-3 py-3 text-sm overflow-x-auto"><code className="leading-6">
{codeLines.join('\n')}
        </code></pre>
      </div>

      {/* Résultat */}
      <div className="text-center text-sm text-slate-700 dark:text-slate-200">
        {varName === 'len' ? (
          <span>print(len([1,2,3])) → <span className="font-mono">3</span> (trouvé dans <span className="font-medium">Builtins</span>)</span>
        ) : (
          <span>print(x) → {found ? <><span className="font-mono">{found === 'Local' ? '"local"' : found === 'Enclosing' ? '"enclosing"' : '"global"'}</span> (dans <span className="font-medium">{found}</span>)</> : <span className="text-rose-600">NameError</span>}</span>
        )}
      </div>
    </div>
  )
}

