"use client"
/* eslint-disable react/no-unescaped-entities */

import React, { useMemo, useState } from "react"

type Tick = {
  allowed: number
  blocked: number
  tokens: number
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

function toFixedPct(n: number) {
  return `${(n * 100).toFixed(1)}%`
}

export function RateLimiterVisualizer() {
  // Token bucket parameters
  const [limitRPS, setLimitRPS] = useState(20)    // tokens per second
  const [burst, setBurst] = useState(40)          // bucket capacity
  const [trafficRPS, setTrafficRPS] = useState(50) // incoming requests per second

  // Simulation params (read-only constants)
  const durationSec = 5
  const ticksPerSec = 10 // 100ms per tick
  const ticks = durationSec * ticksPerSec

  const simulation = useMemo(() => {
    const out: Tick[] = []
    let tokens = Math.min(burst, burst) // start full
    let carryIncoming = 0 // to distribute fractional incoming evenly
    for (let i = 0; i < ticks; i++) {
      // refill tokens
      tokens = Math.min(burst, tokens + limitRPS / ticksPerSec)

      // incoming per tick (deterministic)
      const exactIncoming = trafficRPS / ticksPerSec + carryIncoming
      const incoming = Math.floor(exactIncoming)
      carryIncoming = exactIncoming - incoming

      const canServe = Math.min(incoming, Math.floor(tokens))
      const allowed = Math.max(0, canServe)
      const blocked = Math.max(0, incoming - allowed)
      tokens = tokens - allowed

      out.push({ allowed, blocked, tokens })
    }

    const totals = out.reduce(
      (acc, t) => {
        acc.allowed += t.allowed
        acc.blocked += t.blocked
        return acc
      },
      { allowed: 0, blocked: 0 }
    )
    const totalIncoming = totals.allowed + totals.blocked
    const hit = totalIncoming > 0 ? totals.allowed / totalIncoming : 1
    const drop = totalIncoming > 0 ? totals.blocked / totalIncoming : 0

    // maximum possible requests per tick for scaling the chart
    const maxPerTick = Math.ceil(trafficRPS / ticksPerSec)

    return { ticks: out, totals, totalIncoming, hit, drop, maxPerTick }
  }, [limitRPS, burst, trafficRPS, ticksPerSec, ticks])

  return (
    <div className="w-full max-w-3xl rounded-xl border border-slate-200 dark:border-slate-700 bg-white/80 dark:bg-slate-900/60 p-4 space-y-4">
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div className="text-sm text-slate-800 dark:text-slate-200">Limiteur de débit — Seau à jetons (Token Bucket)</div>
        <div className="flex items-center gap-2 text-xs">
          <Pill>RPS limite</Pill>
          <Pill>Burst</Pill>
          <Pill>Trafic</Pill>
        </div>
      </div>

      {/* Controls */}
      <div className="grid sm:grid-cols-3 gap-4">
        <div className="rounded-lg border border-slate-200 dark:border-slate-700 p-3 bg-slate-50/60 dark:bg-slate-800/40">
          <div className="text-xs font-medium text-slate-500 dark:text-slate-400 mb-1">Limite (tokens/s)</div>
          <div className="flex items-center gap-3">
            <input
              type="range"
              min={1}
              max={200}
              value={limitRPS}
              onChange={(e) => setLimitRPS(parseInt(e.target.value))}
              className="w-full"
            />
            <div className="text-xs w-12 text-right text-slate-600 dark:text-slate-300">{limitRPS}</div>
          </div>
        </div>

        <div className="rounded-lg border border-slate-200 dark:border-slate-700 p-3 bg-slate-50/60 dark:bg-slate-800/40">
          <div className="text-xs font-medium text-slate-500 dark:text-slate-400 mb-1">Capacité (burst)</div>
          <div className="flex items-center gap-3">
            <input
              type="range"
              min={1}
              max={400}
              value={burst}
              onChange={(e) => setBurst(parseInt(e.target.value))}
              className="w-full"
            />
            <div className="text-xs w-12 text-right text-slate-600 dark:text-slate-300">{burst}</div>
          </div>
        </div>

        <div className="rounded-lg border border-slate-200 dark:border-slate-700 p-3 bg-slate-50/60 dark:bg-slate-800/40">
          <div className="text-xs font-medium text-slate-500 dark:text-slate-400 mb-1">Trafic entrant (req/s)</div>
          <div className="flex items-center gap-3">
            <input
              type="range"
              min={0}
              max={400}
              value={trafficRPS}
              onChange={(e) => setTrafficRPS(parseInt(e.target.value))}
              className="w-full"
            />
            <div className="text-xs w-12 text-right text-slate-600 dark:text-slate-300">{trafficRPS}</div>
          </div>
        </div>
      </div>

      {/* KPIs */}
      <div className="rounded-lg border border-slate-200 dark:border-slate-700 p-3 bg-slate-50/60 dark:bg-slate-800/40">
        <div className="grid sm:grid-cols-4 gap-3 text-sm">
          <div className="flex items-center justify-between sm:justify-start sm:flex-col sm:items-start gap-1">
            <span className="text-slate-500 dark:text-slate-400">Fenêtre</span>
            <span className="font-medium">{durationSec}s</span>
          </div>
          <div className="flex items-center justify-between sm:justify-start sm:flex-col sm:items-start gap-1">
            <span className="text-slate-500 dark:text-slate-400">Total</span>
            <span className="font-medium">{simulation.totalIncoming}</span>
          </div>
          <div className="flex items-center justify-between sm:justify-start sm:flex-col sm:items-start gap-1">
            <span className="text-emerald-600 dark:text-emerald-400">Admis</span>
            <span className="font-medium">{simulation.totals.allowed} ({toFixedPct(simulation.hit)})</span>
          </div>
          <div className="flex items-center justify-between sm:justify-start sm:flex-col sm:items-start gap-1">
            <span className="text-rose-600 dark:text-rose-400">Bloqués</span>
            <span className="font-medium">{simulation.totals.blocked} ({toFixedPct(simulation.drop)})</span>
          </div>
        </div>
      </div>

      {/* Timeline */}
      <div className="space-y-2">
        <div className="text-xs font-medium text-slate-500 dark:text-slate-400">Chronologie (100ms par colonne)</div>
        <div className="overflow-x-auto">
          <div
            className="min-w-[600px] grid gap-1"
            style={{ gridTemplateColumns: `repeat(${ticks}, minmax(6px, 1fr))` }}
          >
            {simulation.ticks.map((t, i) => {
              const max = Math.max(1, simulation.maxPerTick)
              const allowedH = (t.allowed / max) * 60
              const blockedH = (t.blocked / max) * 60
              return (
                <div key={i} className="h-16 flex flex-col justify-end">
                  {t.blocked > 0 ? (
                    <div
                      className="bg-rose-400/80 dark:bg-rose-500/90"
                      style={{ height: `${blockedH}px` }}
                      title={`t${i}: blocked ${t.blocked}`}
                    />
                  ) : null}
                  {t.allowed > 0 ? (
                    <div
                      className="bg-emerald-500"
                      style={{ height: `${allowedH}px` }}
                      title={`t${i}: allowed ${t.allowed}`}
                    />
                  ) : (
                    <div className="h-px bg-slate-200 dark:bg-slate-700" />
                  )}
                </div>
              )
            })}
          </div>
        </div>
        <div className="flex items-center gap-3 text-xs text-slate-600 dark:text-slate-400">
          <div className="flex items-center gap-1">
            <span className="inline-block w-3 h-3 bg-emerald-500 rounded-sm" aria-hidden />
            <span>admis</span>
          </div>
          <div className="flex items-center gap-1">
            <span className="inline-block w-3 h-3 bg-rose-500 rounded-sm" aria-hidden />
            <span>bloqués</span>
          </div>
          <div className="ml-auto">
            Capacité actuelle (tokens) dernière colonne:{" "}
            <span className="tabular-nums">{simulation.ticks[simulation.ticks.length - 1]?.tokens.toFixed(1)}</span>
          </div>
        </div>
      </div>

      <div className="text-[11px] text-slate-500 dark:text-slate-400 text-center">
        Conseils: dimensionnez limitRPS pour le nominal, ajustez le burst pour absorber des pics courts. Combinez avec
        files d&apos;attente côté client/proxy, retours 429 avec Retry-After.
      </div>
    </div>
  )
}
