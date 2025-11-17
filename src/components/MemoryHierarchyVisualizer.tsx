"use client"

import React, { useMemo, useState } from "react"
import { Card, CardContent } from "./ui/card"

type Level = {
  id: string
  label: string
  latencyNs: number
  color: string
}

const LEVELS: Level[] = [
  { id: "L1",  label: "Cache L1",     latencyNs: 1,        color: "bg-emerald-500" },
  { id: "L2",  label: "Cache L2",     latencyNs: 4,        color: "bg-emerald-400" },
  { id: "L3",  label: "Cache L3",     latencyNs: 10,       color: "bg-emerald-300" },
  { id: "RAM", label: "RAM",          latencyNs: 100,      color: "bg-amber-400" },
  { id: "SSD", label: "SSD (NVMe)",   latencyNs: 150_000,  color: "bg-violet-400" }, // ~150µs
  { id: "NET", label: "Réseau (LAN)", latencyNs: 100_000_000, color: "bg-rose-400" }, // ~100ms
]

function fmtNs(ns: number) {
  if (ns < 1_000) return `${ns} ns`
  if (ns < 1_000_000) return `${(ns / 1_000).toFixed(1)} µs`
  if (ns < 1_000_000_000) return `${(ns / 1_000_000).toFixed(1)} ms`
  return `${(ns / 1_000_000_000).toFixed(2)} s`
}

type SizeClass = "small" | "medium" | "large" | "xlarge"
type Locality = "sequential" | "random"

function baseHitRates(size: SizeClass): Record<string, number> {
  // Approximate distributions (sum ~ 1 after normalization)
  switch (size) {
    case "small":
      return { L1: 0.95, L2: 0.04, L3: 0.01, RAM: 0, SSD: 0, NET: 0 }
    case "medium":
      return { L1: 0.80, L2: 0.10, L3: 0.08, RAM: 0.02, SSD: 0, NET: 0 }
    case "large":
      return { L1: 0.50, L2: 0.15, L3: 0.20, RAM: 0.15, SSD: 0, NET: 0 }
    case "xlarge":
      return { L1: 0.05, L2: 0.05, L3: 0.10, RAM: 0.60, SSD: 0.20, NET: 0 }
  }
}

function adjustForLocality(dist: Record<string, number>, locality: Locality) {
  // Sequential → favor upper caches; Random → shift toward lower levels (more misses)
  const factor: Record<string, number> =
    locality === "sequential"
      ? { L1: 1.2, L2: 1.15, L3: 1.1, RAM: 0.9, SSD: 0.85, NET: 0.8 }
      : { L1: 0.85, L2: 0.9, L3: 0.95, RAM: 1.1, SSD: 1.15, NET: 1.2 }
  let sum = 0
  const out: Record<string, number> = {}
  for (const k of Object.keys(dist)) {
    out[k] = Math.max(0, dist[k] * (factor[k] ?? 1))
    sum += out[k]
  }
  if (sum <= 0) return dist
  for (const k of Object.keys(out)) out[k] = out[k] / sum
  return out
}

export function MemoryHierarchyVisualizer() {
  const [size, setSize] = useState<SizeClass>("medium")
  const [locality, setLocality] = useState<Locality>("sequential")
  const [showLogScale, setShowLogScale] = useState(true)

  const dist = useMemo(() => {
    const d = baseHitRates(size)
    return adjustForLocality(d, locality)
  }, [size, locality])

  const expectedNs = useMemo(() => {
    let acc = 0
    for (const lvl of LEVELS) {
      acc += (dist[lvl.id] ?? 0) * lvl.latencyNs
    }
    return acc
  }, [dist])

  // For bar widths, use log scale to keep very different latencies visible
  function barWidth(ns: number) {
    if (!showLogScale) {
      const max = LEVELS[LEVELS.length - 1].latencyNs
      return Math.max(2, Math.round((ns / max) * 220))
    }
    const min = Math.log(LEVELS[0].latencyNs + 1)
    const max = Math.log(LEVELS[LEVELS.length - 1].latencyNs + 1)
    const cur = Math.log(ns + 1)
    const t = (cur - min) / (max - min)
    return Math.max(2, Math.round(t * 220))
  }

  return (
    <Card className="p-0">
      <CardContent className="p-4 sm:p-6 space-y-4">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <div className="grid grid-cols-2 gap-3">
            <div>
              <div className="text-xs text-slate-600 dark:text-slate-300 mb-1">Taille des données</div>
              <select
                className="w-full rounded border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 p-2 text-sm"
                value={size}
                onChange={(e) => setSize(e.target.value as SizeClass)}
              >
                <option value="small">Petite (tient en L2)</option>
                <option value="medium">Moyenne (tient en L3)</option>
                <option value="large">Grande (RAM)</option>
                <option value="xlarge">Très grande (SSD)</option>
              </select>
            </div>
            <div>
              <div className="text-xs text-slate-600 dark:text-slate-300 mb-1">Localité d’accès</div>
              <select
                className="w-full rounded border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 p-2 text-sm"
                value={locality}
                onChange={(e) => setLocality(e.target.value as Locality)}
              >
                <option value="sequential">Séquentielle</option>
                <option value="random">Aléatoire</option>
              </select>
            </div>
          </div>
          <label className="inline-flex items-center gap-2 text-xs text-slate-700 dark:text-slate-300">
            <input type="checkbox" checked={showLogScale} onChange={(e) => setShowLogScale(e.target.checked)} />
            Échelle logarithmique
          </label>
        </div>

        <div className="space-y-2">
          {LEVELS.map((lvl) => {
            const p = (dist[lvl.id] ?? 0) * 100
            return (
              <div key={lvl.id} className="flex items-center gap-3">
                <div className="w-28 text-xs text-slate-700 dark:text-slate-300">{lvl.label}</div>
                <div className="flex-1">
                  <div className="flex items-center gap-2">
                    <div
                      className={`h-3 rounded ${lvl.color}`}
                      style={{ width: `${barWidth(lvl.latencyNs)}px` }}
                      title={`Latence ~ ${fmtNs(lvl.latencyNs)}`}
                    />
                    <div className="text-[11px] text-slate-600 dark:text-slate-300">{fmtNs(lvl.latencyNs)}</div>
                    <div className="ml-auto text-[11px] text-slate-600 dark:text-slate-300 shrink-0">{p.toFixed(1)}%</div>
                  </div>
                  <div className="h-1 mt-1 bg-slate-200/60 dark:bg-slate-700/60 rounded overflow-hidden">
                    <div
                      className="h-full bg-slate-900/20 dark:bg-white/20"
                      style={{ width: `${p}%` }}
                      aria-hidden
                    />
                  </div>
                </div>
              </div>
            )
          })}
        </div>

        <div className="border-t border-slate-200 dark:border-slate-700 pt-3 grid sm:grid-cols-2 gap-3">
          <div className="text-sm">
            <span className="text-slate-700 dark:text-slate-200 font-medium">Latence moyenne estimée</span>
            <div className="text-lg font-semibold">{fmtNs(Math.round(expectedNs))}</div>
            <div className="text-[11px] text-slate-500 dark:text-slate-400">
              Somme pondérée des latences par la distribution d’accès (hit/miss) selon la taille et la localité.
            </div>
          </div>
          <div className="text-xs text-slate-600 dark:text-slate-300 space-y-1">
            <div>Conseils:</div>
            <ul className="list-disc list-inside space-y-1">
              <li>Favorisez la localité (parcours séquentiels, structures contiguës).</li>
              <li>Réduisez la taille de travail active pour rester dans les caches.</li>
              <li>Regroupez les E/S pour amortir les accès SSD/réseau plus lents.</li>
            </ul>
          </div>
        </div>
      </CardContent>
    </Card>
  )
}
