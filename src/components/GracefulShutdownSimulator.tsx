"use client"

import React, { useEffect, useMemo, useRef, useState } from "react"

type InFlight = {
  id: number
  remaining: number // seconds remaining to complete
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

function secondsFmt(s: number) {
  return `${Math.max(0, s).toFixed(1)}s`
}

export function GracefulShutdownSimulator() {
  // Controls
  const [incomingRPS, setIncomingRPS] = useState(30) // requests/s while accepting
  const [avgDuration, setAvgDuration] = useState(2.5) // seconds
  const [deadlineSec, setDeadlineSec] = useState(10) // grace period after SIGTERM

  // Runtime state
  const [running, setRunning] = useState(false)
  const [accepting, setAccepting] = useState(true)
  const [deadlineActive, setDeadlineActive] = useState(false)
  const [deadlineRemaining, setDeadlineRemaining] = useState(0)

  const [inFlight, setInFlight] = useState<InFlight[]>([])
  const [completed, setCompleted] = useState(0)
  const [dropped, setDropped] = useState(0)
  const [rejected, setRejected] = useState(0)

  const tickMs = 200
  const dt = tickMs / 1000

  // For deterministic fractional arrivals
  const carryRef = useRef(0)
  const idRef = useRef(1)

  const sampleDuration = () => {
    // Sample around avgDuration: uniform in [0.5x, 1.5x]
    const u = 0.5 + Math.random()
    return Math.max(0.1, avgDuration * u)
  }

  useEffect(() => {
    if (!running) return
    const t = setInterval(() => {
      setInFlight(prev => {
        let arr = [...prev]

        // Spawn incoming
        if (accepting) {
          const exact = incomingRPS * dt + carryRef.current
          const arriving = Math.floor(exact)
          carryRef.current = exact - arriving
          if (arriving > 0) {
            const newOnes: InFlight[] = Array.from({ length: arriving }, () => ({
              id: idRef.current++,
              remaining: sampleDuration(),
            }))
            arr.push(...newOnes)
          }
        } else {
          // not accepting => count would-be arrivals as rejected
          const exact = incomingRPS * dt + carryRef.current
          const arriving = Math.floor(exact)
          carryRef.current = exact - arriving
          if (arriving > 0) {
            setRejected(r => r + arriving)
          }
        }

        // Advance in-flight
        let completedNow = 0
        arr = arr
          .map(r => ({ ...r, remaining: r.remaining - dt }))
          .filter(r => {
            if (r.remaining <= 0) {
              completedNow++
              return false
            }
            return true
          })
        if (completedNow > 0) setCompleted(c => c + completedNow)

        return arr
      })

      // Deadline countdown
      if (deadlineActive) {
        setDeadlineRemaining(rem => {
          const next = rem - dt
          if (next <= 0) {
            // Drop remaining and stop
            setInFlight(curr => {
              if (curr.length > 0) setDropped(d => d + curr.length)
              return []
            })
            setRunning(false)
            setAccepting(false)
            setDeadlineActive(false)
            return 0
          }
          return next
        })
      }

      // Auto stop when no traffic left and not accepting
      setInFlight(curr => {
        if (!accepting && curr.length === 0 && !deadlineActive) {
          setRunning(false)
        }
        return curr
      })
    }, tickMs)
    return () => clearInterval(t)
  }, [running, accepting, incomingRPS, deadlineActive, dt])

  const stats = useMemo(() => {
    const total = completed + dropped + rejected + inFlight.length
    return { total }
  }, [completed, dropped, rejected, inFlight.length])

  const onSigterm = () => {
    if (!deadlineActive) {
      setAccepting(false)
      setDeadlineActive(true)
      setDeadlineRemaining(deadlineSec)
      if (!running) setRunning(true)
    }
  }

  const onReset = () => {
    setRunning(false)
    setAccepting(true)
    setDeadlineActive(false)
    setDeadlineRemaining(0)
    setInFlight([])
    setCompleted(0)
    setDropped(0)
    setRejected(0)
    carryRef.current = 0
  }

  return (
    <div className="w-full max-w-3xl rounded-xl border border-slate-200 dark:border-slate-700 bg-white/80 dark:bg-slate-900/60 p-4 space-y-4">
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div className="text-sm text-slate-800 dark:text-slate-200">Arrêt gracieux (SIGTERM) — simulation</div>
        <div className="flex items-center gap-2 text-xs">
          <Pill variant={accepting ? "emerald" : "amber"}>{accepting ? "Acceptation ON" : "Acceptation OFF"}</Pill>
          <Pill variant={deadlineActive ? "rose" : "slate"}>
            {deadlineActive ? `Deadline: ${secondsFmt(deadlineRemaining)}` : "Aucune deadline"}
          </Pill>
        </div>
      </div>

      {/* Controls */}
      <div className="grid sm:grid-cols-3 gap-4">
        <div className="rounded-lg border border-slate-200 dark:border-slate-700 p-3 bg-slate-50/60 dark:bg-slate-800/40">
          <div className="text-xs font-medium text-slate-500 dark:text-slate-400 mb-1">Trafic entrant (req/s)</div>
          <div className="flex items-center gap-3">
            <input
              type="range"
              min={0}
              max={200}
              value={incomingRPS}
              onChange={(e) => setIncomingRPS(parseInt(e.target.value))}
              className="w-full"
            />
            <div className="text-xs w-12 text-right text-slate-600 dark:text-slate-300">{incomingRPS}</div>
          </div>
        </div>
        <div className="rounded-lg border border-slate-200 dark:border-slate-700 p-3 bg-slate-50/60 dark:bg-slate-800/40">
          <div className="text-xs font-medium text-slate-500 dark:text-slate-400 mb-1">Durée moyenne requête (s)</div>
          <div className="flex items-center gap-3">
            <input
              type="range"
              min={0.1}
              max={10}
              step={0.1}
              value={avgDuration}
              onChange={(e) => setAvgDuration(parseFloat(e.target.value))}
              className="w-full"
            />
            <div className="text-xs w-12 text-right text-slate-600 dark:text-slate-300">{avgDuration.toFixed(1)}</div>
          </div>
        </div>
        <div className="rounded-lg border border-slate-200 dark:border-slate-700 p-3 bg-slate-50/60 dark:bg-slate-800/40">
          <div className="text-xs font-medium text-slate-500 dark:text-slate-400 mb-1">Deadline d’arrêt (s)</div>
          <div className="flex items-center gap-3">
            <input
              type="range"
              min={1}
              max={60}
              value={deadlineSec}
              onChange={(e) => setDeadlineSec(parseInt(e.target.value))}
              className="w-full"
              disabled={deadlineActive}
            />
            <div className="text-xs w-12 text-right text-slate-600 dark:text-slate-300">{deadlineSec}</div>
          </div>
        </div>
      </div>

      {/* Actions */}
      <div className="flex flex-wrap items-center justify-center gap-3">
        <button
          className="px-4 py-1.5 bg-blue-500 hover:bg-blue-600 text-white rounded-md transition-colors"
          onClick={() => setRunning(r => !r)}
        >
          {running ? "⏸ Pause" : "▶ Lecture"}
        </button>
        <button
          className="px-3 py-1.5 bg-amber-100 dark:bg-amber-900/30 hover:bg-amber-200 dark:hover:bg-amber-900/50 text-amber-800 dark:text-amber-300 rounded-md transition-colors disabled:opacity-50"
          onClick={onSigterm}
          disabled={deadlineActive}
          title="SIGTERM: cesser d’accepter, démarrer le décompte; drainer les connexions en cours"
        >
          SIGTERM (graceful)
        </button>
        <button
          className="px-3 py-1.5 bg-emerald-100 dark:bg-emerald-900/30 hover:bg-emerald-200 dark:hover:bg-emerald-900/50 text-emerald-800 dark:text-emerald-300 rounded-md transition-colors"
          onClick={() => {
            setAccepting(true)
            setDeadlineActive(false)
            setDeadlineRemaining(0)
            if (!running) setRunning(true)
          }}
        >
          Reprendre acceptation
        </button>
        <button
          className="px-3 py-1.5 bg-slate-100 dark:bg-slate-700 hover:bg-slate-200 dark:hover:bg-slate-600 rounded-md transition-colors"
          onClick={onReset}
        >
          ↻ Reset
        </button>
      </div>

      {/* KPIs */}
      <div className="rounded-lg border border-slate-200 dark:border-slate-700 p-3 bg-slate-50/60 dark:bg-slate-800/40">
        <div className="grid sm:grid-cols-5 gap-3 text-sm">
          <div className="flex items-center justify-between sm:justify-start sm:flex-col sm:items-start gap-1">
            <span className="text-slate-500 dark:text-slate-400">In‑flight</span>
            <span className="font-medium">{inFlight.length}</span>
          </div>
          <div className="flex items-center justify-between sm:justify-start sm:flex-col sm:items-start gap-1">
            <span className="text-emerald-600 dark:text-emerald-400">Terminées</span>
            <span className="font-medium">{completed}</span>
          </div>
          <div className="flex items-center justify-between sm:justify-start sm:flex-col sm:items-start gap-1">
            <span className="text-rose-600 dark:text-rose-400">Interrompues</span>
            <span className="font-medium">{dropped}</span>
          </div>
          <div className="flex items-center justify-between sm:justify-start sm:flex-col sm:items-start gap-1">
            <span className="text-amber-700 dark:text-amber-300">Rejetées (post‑SIGTERM)</span>
            <span className="font-medium">{rejected}</span>
          </div>
          <div className="flex items-center justify-between sm:justify-start sm:flex-col sm:items-start gap-1">
            <span className="text-slate-500 dark:text-slate-400">Total</span>
            <span className="font-medium">{stats.total}</span>
          </div>
        </div>
      </div>

      {/* In‑flight timeline bars */}
      <div className="space-y-2">
        <div className="text-xs font-medium text-slate-500 dark:text-slate-400">Requêtes en cours (barres = temps restant)</div>
        <div className="rounded-lg border border-slate-200 dark:border-slate-700 p-2 bg-slate-50/60 dark:bg-slate-800/40 overflow-x-auto">
          <div className="flex flex-wrap gap-1">
            {inFlight.length === 0 ? (
              <div className="text-xs text-slate-500 dark:text-slate-400 px-2 py-1">Aucune requête en cours</div>
            ) : (
              inFlight.slice(0, 120).map(r => {
                const w = Math.max(8, Math.min(120, Math.round((r.remaining / Math.max(0.1, avgDuration * 1.5)) * 120)))
                return (
                  <div
                    key={r.id}
                    className="h-3 rounded-sm bg-blue-500/80 dark:bg-blue-500"
                    style={{ width: `${w}px` }}
                    title={`#${r.id} — reste ${secondsFmt(r.remaining)}`}
                  />
                )
              })
            )}
          </div>
        </div>
        <div className="text-[11px] text-slate-500 dark:text-slate-400">
          Bonnes pratiques: sur SIGTERM, cessez d’accepter, exposez une deadline raisonnable (env/param), drainez les connexions,
          et forcez l’arrêt à l’échéance pour éviter des écritures en vol indéfinies. Couplé à un orchestrateur (systemd/K8s) pour rediriger le trafic.
        </div>
      </div>
    </div>
  )
}
