"use client"
import { useEffect, useMemo, useState } from 'react'

type Step = { n: number; q: number; r: number }

const DIGITS = '0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZ'

function sanitizeNumber(input: string) {
  return (input || '')
    .toUpperCase()
    .replace(/\s|_/g, '')
}

function isValidForBase(input: string, base: number) {
  const s = sanitizeNumber(input)
  if (!s) return false
  for (const ch of s) {
    const v = DIGITS.indexOf(ch)
    if (v < 0 || v >= base) return false
  }
  return true
}

function parseInBase(input: string, base: number): number {
  const s = sanitizeNumber(input)
  let acc = 0
  for (const ch of s) {
    const v = DIGITS.indexOf(ch)
    if (v < 0 || v >= base) return NaN
    acc = acc * base + v
  }
  return acc
}

function toCascadeSteps(n0: number, base: number): Step[] {
  const steps: Step[] = []
  if (!Number.isFinite(n0) || n0 < 0) return steps
  // Special case for 0
  if (n0 === 0) return [{ n: 0, q: 0, r: 0 }]
  let n = Math.floor(n0)
  while (n > 0) {
    const q = Math.floor(n / base)
    const r = n % base
    steps.push({ n, q, r })
    n = q
  }
  return steps
}

function digitsFromSteps(steps: Step[], base: number): string {
  if (!steps.length) return ''
  const ds = steps.map(s => s.r).reverse()
  return ds.map(d => DIGITS[d] || '?').join('') || '0'
}

type AccumStep = { index: number; accPrev: number; digitChar: string; digitVal: number; accNext: number }

function toAccumSteps(numStr: string, base: number): AccumStep[] {
  const s = sanitizeNumber(numStr)
  const steps: AccumStep[] = []
  if (!s) return steps
  let acc = 0
  for (let i = 0; i < s.length; i++) {
    const ch = s[i]
    const v = DIGITS.indexOf(ch)
    if (v < 0 || v >= base) return []
    const accPrev = acc
    const accNext = accPrev * base + v
    steps.push({ index: i, accPrev, digitChar: ch, digitVal: v, accNext })
    acc = accNext
  }
  return steps
}

export function BaseConversionVisualizer() {
  const [numStr, setNumStr] = useState('42')
  const [srcBase, setSrcBase] = useState(10)
  const [dstBase, setDstBase] = useState(2)
  const [mode, setMode] = useState<'toDst'|'toDec'>('toDst')
  const [current, setCurrent] = useState(0)
  const [playing, setPlaying] = useState(false)
  const [speed, setSpeed] = useState(900)

  const valid = isValidForBase(numStr, srcBase)
  const value = useMemo(() => (valid ? parseInBase(numStr, srcBase) : NaN), [numStr, srcBase, valid])
  const stepsToDst = useMemo(() => (Number.isFinite(value) ? toCascadeSteps(value, dstBase) : []), [value, dstBase])
  const stepsToDec = useMemo(() => (valid ? toAccumSteps(numStr, srcBase) : []), [numStr, srcBase, valid])
  const stepsLen = mode === 'toDst' ? stepsToDst.length : stepsToDec.length
  const shownDst = stepsToDst.slice(0, Math.max(1, current))
  const shownDec = stepsToDec.slice(0, Math.max(1, current))
  const finalDigits = digitsFromSteps(stepsToDst, dstBase)

  useEffect(() => {
    if (!playing) return
    if (current >= stepsLen) { setPlaying(false); return }
    const t = setTimeout(() => setCurrent(c => Math.min(c + 1, stepsLen)), speed)
    return () => clearTimeout(t)
  }, [playing, current, stepsLen, speed])

  useEffect(() => { setCurrent(0); setPlaying(false) }, [numStr, srcBase, dstBase, mode])

  return (
    <div className="space-y-4 p-4 bg-white dark:bg-slate-800 rounded-lg border border-slate-200 dark:border-slate-700 shadow-sm">
      <div className="grid gap-3 sm:grid-cols-[1fr_auto_auto] items-end">
        <label className="block">
          <span className="block text-sm text-slate-600 dark:text-slate-400 mb-1">Nombre</span>
          <input
            value={numStr}
            onChange={e => setNumStr(e.target.value)}
            className="w-full px-3 py-2 border border-slate-300 dark:border-slate-600 rounded-md bg-white dark:bg-slate-700 text-slate-900 dark:text-slate-100"
            placeholder="Ex: 1F3A ou 42"
          />
        </label>
        <label className="block">
          <span className="block text-sm text-slate-600 dark:text-slate-400 mb-1">Base source</span>
          <input type="number" min={2} max={36} value={srcBase} onChange={e => setSrcBase(Number(e.target.value))}
            className="w-28 px-3 py-2 border border-slate-300 dark:border-slate-600 rounded-md bg-white dark:bg-slate-700 text-slate-900 dark:text-slate-100" />
        </label>
        <label className="block">
          <span className="block text-sm text-slate-600 dark:text-slate-400 mb-1">Base cible</span>
          <input type="number" min={2} max={36} value={dstBase} onChange={e => setDstBase(Number(e.target.value))}
            className="w-28 px-3 py-2 border border-slate-300 dark:border-slate-600 rounded-md bg-white dark:bg-slate-700 text-slate-900 dark:text-slate-100" />
        </label>
      </div>

      {!valid && (
        <div className="p-2 rounded bg-amber-50 dark:bg-amber-900/30 text-amber-800 dark:text-amber-200 text-sm">Nombre invalide pour la base source.</div>
      )}

      {valid && (
        <div className="space-y-3">
          <div className="flex items-center gap-2">
            <span className="text-sm text-slate-600 dark:text-slate-400">Animation:</span>
            <div className="inline-flex rounded-md border border-slate-300 dark:border-slate-600 overflow-hidden">
              <button
                className={`px-3 py-1 text-sm ${mode==='toDec'?'bg-blue-600 text-white':'bg-white dark:bg-slate-800'}`}
                onClick={()=>{ setMode('toDec'); setCurrent(0); setPlaying(false) }}
              >Base source → décimal</button>
              <button
                className={`px-3 py-1 text-sm border-l border-slate-300 dark:border-slate-600 ${mode==='toDst'?'bg-blue-600 text-white':'bg-white dark:bg-slate-800'}`}
                onClick={()=>{ setMode('toDst'); setCurrent(0); setPlaying(false) }}
              >Décimal → base cible</button>
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="min-w-[420px] w-full text-sm">
              <thead>
                {mode === 'toDst' ? (
                  <tr className="text-left text-slate-600 dark:text-slate-400">
                    <th className="py-1 pr-2">n</th>
                    <th className="py-1 pr-2">÷ base</th>
                    <th className="py-1 pr-2">quotient</th>
                    <th className="py-1 pr-2">reste</th>
                  </tr>
                ) : (
                  <tr className="text-left text-slate-600 dark:text-slate-400">
                    <th className="py-1 pr-2">étape</th>
                    <th className="py-1 pr-2">acc</th>
                    <th className="py-1 pr-2">× base</th>
                    <th className="py-1 pr-2">+ chiffre</th>
                    <th className="py-1 pr-2">→ nouveau acc</th>
                  </tr>
                )}
              </thead>
              <tbody>
                {mode === 'toDst' && shownDst.map((s, i) => (
                  <tr key={i} className="border-t border-slate-200 dark:border-slate-700">
                    <td className="py-1 pr-2 font-mono">{s.n}</td>
                    <td className="py-1 pr-2">÷ {dstBase}</td>
                    <td className="py-1 pr-2 font-mono">{s.q}</td>
                    <td className="py-1 pr-2 font-mono">{s.r} <span className="opacity-60">({DIGITS[s.r]})</span></td>
                  </tr>
                ))}
                {mode === 'toDec' && shownDec.map((s, i) => (
                  <tr key={i} className="border-t border-slate-200 dark:border-slate-700">
                    <td className="py-1 pr-2">{s.index + 1}</td>
                    <td className="py-1 pr-2 font-mono">{s.accPrev}</td>
                    <td className="py-1 pr-2">× {srcBase}</td>
                    <td className="py-1 pr-2 font-mono">+ {s.digitVal} <span className="opacity-60">({s.digitChar})</span></td>
                    <td className="py-1 pr-2 font-mono">→ {s.accNext}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="p-3 rounded bg-blue-50 dark:bg-blue-900/30 text-blue-900 dark:text-blue-100">
            Résultat: <span className="font-mono font-semibold">{Number.isFinite(value) ? value : '—'}</span> en base {srcBase}
            {stepsToDst.length > 0 && (
              <>
                {' '}= <span className="font-mono font-semibold">{finalDigits || '0'}</span> en base {dstBase}
              </>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <button
              className="px-3 py-2 bg-slate-100 dark:bg-slate-700 hover:bg-slate-200 dark:hover:bg-slate-600 rounded-md transition-colors disabled:opacity-50"
              onClick={() => setCurrent(c => Math.max(0, c - 1))}
              disabled={current <= 0}
            >
              ← Précédent
            </button>
            <button
              className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-md transition-colors disabled:opacity-50"
              onClick={() => setPlaying(p => !p)}
              disabled={stepsLen === 0}
            >
              {playing ? '⏸ Pause' : (current >= stepsLen ? '↻ Recommencer' : '▶ Lecture')}
            </button>
            <button
              className="px-3 py-2 bg-slate-100 dark:bg-slate-700 hover:bg-slate-200 dark:hover:bg-slate-600 rounded-md transition-colors disabled:opacity-50"
              onClick={() => setCurrent(c => Math.min(stepsLen, c + 1))}
              disabled={current >= stepsLen}
            >
              Suivant →
            </button>
            <div className="flex items-center gap-2 text-sm text-slate-600 dark:text-slate-400 ml-auto">
              <span>Vitesse</span>
              <input type="range" min={200} max={2000} step={100} value={speed} onChange={e => setSpeed(Number(e.target.value))} />
              <span>{speed}ms</span>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
