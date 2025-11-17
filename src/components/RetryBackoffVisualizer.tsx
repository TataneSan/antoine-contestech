"use client"

import React, { useMemo, useState } from "react"

type Jitter = "none" | "full" | "decorrelated"

type Attempt = {
  index: number
  delayMs: number
  atMs: number
  success: boolean
}

function Pill({
  children,
  variant = "slate",
}: {
  children: React.ReactNode
  variant?: "blue" | "emerald" | "rose" | "amber" | "slate"
}) {
  const cls =
    variant === "blue"
      ? "bg-blue-50 dark:bg-blue-900/20 text-blue-700 dark:text-blue-300 border-blue-200/60 dark:border-blue-800/60"
      : variant === "emerald"
      ? "bg-emerald-50 dark:bg-emerald-900/20 text-emerald-700 dark:text-emerald-300 border-emerald-200/60 dark:border-emerald-800/60"
      : variant === "rose"
      ? "bg-rose-50 dark:bg-rose-900/20 text-rose-700 dark:text-rose-300 border-rose-200/60 dark:border-rose-800/60"
      : variant === "amber"
      ? "bg-amber-50 dark:bg-amber-900/20 text-amber-700 dark:text-amber-300 border-amber-200/60 dark:border-amber-800/60"
      : "bg-slate-50 dark:bg-slate-800/60 text-slate-700 dark:text-slate-300 border-slate-200/60 dark:border-slate-700/60"
  return <span className={`px-2 py-0.5 rounded-full text-xs border whitespace-nowrap ${cls}`}>{children}</span>
}

function clamp(n: number, min: number, max: number) {
  return Math.max(min, Math.min(max, n))
}

export function RetryBackoffVisualizer() {
  const [baseDelay, setBaseDelay] = useState(200) // ms
  const [factor, setFactor] = useState(2) // exponential factor
  const [maxDelay, setMaxDelay] = useState(4000) // ms
  const [maxAttempts, setMaxAttempts] = useState(6)
  const [jitter, setJitter] = useState<Jitter>("full")
  const [successProb, setSuccessProb] = useState(0.4) // success chance per attempt
  const [seed, setSeed] = useState(42)

  // simple seeded RNG for determinism
  const rng = useMemo(() => {
    let s = seed >>> 0
    return () => {
      // xorshift32
      s ^= s << 13
      s ^= s >>> 17
      s ^= s << 5
      return ((s >>> 0) % 10000) / 10000
    }
  }, [seed])

  const attempts = useMemo<Attempt[]>(() => {
    const out: Attempt[] = []
    let t = 0
    let prev = baseDelay
    for (let i = 0; i < maxAttempts; i++) {
      let delay = i === 0 ? 0 : clamp(Math.min(baseDelay * Math.pow(factor, i - 1), maxDelay), 0, maxDelay)
      if (i > 0) {
        if (jitter === "full") {
          // random in [0, delay]
          delay = (rng() * delay) | 0
        } else if (jitter === "decorrelated") {
          // decorrelated jitter (AWS style): delay = min(maxDelay, random(base, prev*3))
          const high = Math.min(maxDelay, Math.max(baseDelay, prev * 3))
          delay = Math.floor(baseDelay + rng() * (high - baseDelay))
        } // none: use plain exponential delay
      }
      const success = rng() < successProb
      t += delay
      out.push({ index: i + 1, delayMs: delay, atMs: t, success })
      prev = delay === 0 ? baseDelay : delay
      if (success) break
    }
    return out
  }, [baseDelay, factor, maxDelay, maxAttempts, jitter, successProb, rng])

  const totalTime = attempts.length ? attempts[attempts.length - 1].atMs : 0
  const maxWidth = Math.max(600, Math.min(1200, Math.ceil(totalTime * 0.5) + 100))

  const result = attempts.find(a => a.success)
  const statusLabel = result
    ? { label: `Succès à l’essai #${result.index} (${result.atMs}ms)`, variant: "emerald" as const }
    : { label: `Échec après ${attempts.length} essais (${totalTime}ms)`, variant: "rose" as const }

  return (
    <div className="w-full max-w-4xl rounded-xl border border-slate-200 dark:border-slate-700 bg-white/80 dark:bg-slate-900/60 p-4 space-y-4">
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div className="text-sm text-slate-800 dark:text-slate-200">Retry + backoff exponentiel avec jitter</div>
        <div className="flex items-center gap-2 text-xs">
          <Pill variant={statusLabel.variant}>{statusLabel.label}</Pill>
          <Pill>Attempts: {attempts.length}</Pill>
          <Pill>Temps total: {totalTime}ms</Pill>
        </div>
      </div>

      {/* Controls */}
      <div className="grid md:grid-cols-3 gap-4">
        <div className="rounded-lg border border-slate-200 dark:border-slate-700 p-3 bg-slate-50/60 dark:bg-slate-800/40 space-y-2">
          <div className="text-xs font-medium text-slate-500 dark:text-slate-400">Délais</div>
          <div className="text-xs flex items-center gap-2">
            <span className="w-24 text-slate-500">Base (ms)</span>
            <input type="range" min={10} max={1000} step={10} value={baseDelay} onChange={(e)=>setBaseDelay(parseInt(e.target.value))} className="flex-1" />
            <span className="w-12 text-right">{baseDelay}</span>
          </div>
          <div className="text-xs flex items-center gap-2">
            <span className="w-24 text-slate-500">Facteur</span>
            <input type="range" min={1} max={4} step={0.1} value={factor} onChange={(e)=>setFactor(parseFloat(e.target.value))} className="flex-1" />
            <span className="w-12 text-right">{factor.toFixed(1)}</span>
          </div>
          <div className="text-xs flex items-center gap-2">
            <span className="w-24 text-slate-500">Max (ms)</span>
            <input type="range" min={100} max={20000} step={100} value={maxDelay} onChange={(e)=>setMaxDelay(parseInt(e.target.value))} className="flex-1" />
            <span className="w-16 text-right">{maxDelay}</span>
          </div>
        </div>

        <div className="rounded-lg border border-slate-200 dark:border-slate-700 p-3 bg-slate-50/60 dark:bg-slate-800/40 space-y-2">
          <div className="text-xs font-medium text-slate-500 dark:text-slate-400">Stratégie</div>
          <div className="text-xs flex items-center gap-2">
            <span className="w-24 text-slate-500">Max essais</span>
            <input type="range" min={1} max={12} step={1} value={maxAttempts} onChange={(e)=>setMaxAttempts(parseInt(e.target.value))} className="flex-1" />
            <span className="w-12 text-right">{maxAttempts}</span>
          </div>
          <div className="text-xs flex items-center gap-2">
            <span className="w-24 text-slate-500">Jitter</span>
            <select
              className="px-2 py-1 rounded border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 text-xs"
              value={jitter}
              onChange={(e)=>setJitter(e.target.value as Jitter)}
            >
              <option value="none">none</option>
              <option value="full">full</option>
              <option value="decorrelated">decorrelated</option>
            </select>
          </div>
          <div className="text-[11px] text-slate-500 dark:text-slate-400">
            Jitter recommandé: full ou decorrelated, pour éviter la synchronisation de retries (thundering herd).
          </div>
        </div>

        <div className="rounded-lg border border-slate-200 dark:border-slate-700 p-3 bg-slate-50/60 dark:bg-slate-800/40 space-y-2">
          <div className="text-xs font-medium text-slate-500 dark:text-slate-400">Succès probabiliste</div>
          <div className="text-xs flex items-center gap-2">
            <span className="w-24 text-slate-500">P(succès)</span>
            <input type="range" min={0} max={1} step={0.05} value={successProb} onChange={(e)=>setSuccessProb(parseFloat(e.target.value))} className="flex-1" />
            <span className="w-12 text-right">{Math.round(successProb*100)}%</span>
          </div>
          <div className="text-xs flex items-center gap-2">
            <span className="w-24 text-slate-500">Seed</span>
            <input type="range" min={1} max={999} step={1} value={seed} onChange={(e)=>setSeed(parseInt(e.target.value))} className="flex-1" />
            <span className="w-12 text-right">{seed}</span>
          </div>
          <div className="text-[11px] text-slate-500 dark:text-slate-400">
            Modélise un service flaky: chaque essai a une chance de réussite indépendante.
          </div>
        </div>
      </div>

      {/* Timeline */}
      <div className="space-y-2">
        <div className="text-xs font-medium text-slate-500 dark:text-slate-400">Chronologie des essais</div>
        <div className="overflow-x-auto">
          <div className="rounded-lg border border-slate-200 dark:border-slate-700 p-3 bg-slate-50/60 dark:bg-slate-800/40" style={{ minWidth: maxWidth }}>
            <div className="relative h-16">
              {/* baseline */}
              <div className="absolute left-0 right-0 top-1/2 -mt-px h-px bg-slate-300 dark:bg-slate-700" />
              {attempts.map((a, i) => {
                const x = a.atMs * 0.5 // scale: 2px per ms
                return (
                  <div key={i} className="absolute bottom-0" style={{ left: `${x}px` }} title={`t=${a.atMs}ms, delay=${a.delayMs}ms`}>
                    <div
                      className={`w-2 h-10 rounded-sm ${a.success ? "bg-emerald-500" : "bg-rose-500"}`}
                      aria-label={a.success ? "succès" : "échec"}
                    />
                    <div className="text-[10px] text-slate-600 dark:text-slate-400 text-center mt-1">#{a.index}</div>
                  </div>
                )
              })}
            </div>
            <div className="mt-2 text-[11px] text-slate-500 dark:text-slate-400">
              Barres verticales: instants des tentatives. Vert = succès; Rouge = échec. Les délais sont calculés selon la stratégie sélectionnée.
            </div>
          </div>
        </div>
      </div>

      {/* Tips */}
      <div className="text-[11px] text-slate-500 dark:text-slate-400 text-center">
        Bonnes pratiques: limiter le nombre d’essais, utiliser jitter, arrêter après erreurs non-retryables (4xx), et propager un idempotency-key si nécessaire.
      </div>
    </div>
  )
}
