"use client"

import { useEffect, useMemo, useState } from "react"

type Level = {
  id: string
  label: string
  sizeKb: number
  latencyNs: number
  efficiency: number
  color: string
}

type ScenarioPreset = {
  id: string
  label: string
  workingSetKb: number
  stride: number
  threads: number
  prefetch: boolean
}

type Metrics = {
  levels: Array<Level & { hitRate: number }>
  dramMiss: number
  averageLatency: number
  effectiveBandwidthGbps: number
}

const hierarchy: Level[] = [
  { id: "l1", label: "L1", sizeKb: 64, latencyNs: 1.2, efficiency: 0.95, color: "bg-emerald-400" },
  { id: "l2", label: "L2", sizeKb: 512, latencyNs: 4.5, efficiency: 0.85, color: "bg-sky-400" },
  { id: "l3", label: "L3", sizeKb: 4096, latencyNs: 12, efficiency: 0.75, color: "bg-indigo-400" },
]

const dramLatencyNs = 85

const presets: ScenarioPreset[] = [
  {
    id: "boucle",
    label: "Boucle séquentielle (tableau 64 KB)",
    workingSetKb: 64,
    stride: 1,
    threads: 1,
    prefetch: true,
  },
  {
    id: "random",
    label: "Accès aléatoires (2 MB, 2 threads)",
    workingSetKb: 2048,
    stride: 128,
    threads: 2,
    prefetch: false,
  },
  {
    id: "analytics",
    label: "Scan analytique (32 MB, 4 threads)",
    workingSetKb: 32768,
    stride: 16,
    threads: 4,
    prefetch: true,
  },
]

function clamp(value: number, min: number, max: number) {
  return Math.min(max, Math.max(min, value))
}

function estimateMetrics(workingSetKb: number, stride: number, threads: number, prefetch: boolean): Metrics {
  const localityFactor = 1 / (1 + Math.log2(Math.max(1, stride)))
  const concurrencyFactor = 1 / (1 + 0.15 * Math.max(0, threads - 1))
  const prefetchFactor = prefetch ? 1.15 : 1

  let remainingMiss = 1
  const levels = hierarchy.map((level) => {
    const capacityFactor = clamp(level.sizeKb / Math.max(1, workingSetKb), 0, 1)
    const rawScore = capacityFactor * localityFactor * concurrencyFactor * prefetchFactor * level.efficiency
    const catchRate = Math.min(remainingMiss, rawScore)
    const hitRate = catchRate
    remainingMiss -= hitRate
    return {
      ...level,
      hitRate,
    }
  })

  const dramMiss = clamp(remainingMiss, 0, 1)
  const averageLatency =
    levels.reduce((acc, level) => acc + level.hitRate * level.latencyNs, 0) + dramMiss * dramLatencyNs
  const effectiveBandwidthGbps = clamp((64 / averageLatency) * 1e3, 0, 120) // 64 bytes / latence en ns → Go/s approximatif

  return {
    levels,
    dramMiss,
    averageLatency,
    effectiveBandwidthGbps,
  }
}

function formatWorkingSet(value: number) {
  if (value >= 1024) {
    return `${(value / 1024).toFixed(1)} MB`
  }
  return `${value} KB`
}

export function CacheHierarchyExplorer() {
  const [workingSetKb, setWorkingSetKb] = useState(256)
  const [stride, setStride] = useState(8)
  const [threads, setThreads] = useState(1)
  const [prefetch, setPrefetch] = useState(true)

  const metrics = useMemo(
    () => estimateMetrics(workingSetKb, stride, threads, prefetch),
    [workingSetKb, stride, threads, prefetch]
  )

  useEffect(() => {
    setWorkingSetKb((value) => clamp(value, 4, 65536))
    setStride((value) => clamp(value, 1, 256))
    setThreads((value) => clamp(value, 1, 12))
  }, [])

  const missRate = metrics.dramMiss
  const hitSummary = metrics.levels.map((level) => ({
    id: level.id,
    label: level.label,
    hitRate: level.hitRate,
  }))

  return (
    <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white/95 dark:bg-slate-950/50 p-5 space-y-6 shadow-sm">
      <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
        <div className="space-y-1.5">
          <h3 className="text-lg font-semibold text-slate-900 dark:text-slate-100">Hiérarchie mémoire — simulateur</h3>
          <p className="text-sm text-slate-600 dark:text-slate-300 max-w-2xl">
            Ajustez la taille d’ensemble de travail, le pas d’accès et le nombre de threads pour estimer la répartition des hits dans la hiérarchie cache et l’impact sur la latence moyenne.
          </p>
        </div>
        <div className="flex w-full flex-col gap-2 sm:flex-row sm:items-end sm:justify-end">
          <div className="space-y-1">
            <label className="text-xs font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">Scénarios</label>
            <div className="flex flex-wrap gap-2">
              {presets.map((preset) => (
                <button
                  key={preset.id}
                  onClick={() => {
                    setWorkingSetKb(preset.workingSetKb)
                    setStride(preset.stride)
                    setThreads(preset.threads)
                    setPrefetch(preset.prefetch)
                  }}
                  className="rounded-full border border-slate-200 dark:border-slate-700 bg-white/80 px-3 py-1 text-xs font-medium text-slate-600 dark:bg-slate-950/40 dark:text-slate-200 shadow-sm hover:border-emerald-400/70 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500"
                >
                  {preset.label}
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>

      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        <ControlCard
          label="Ensemble de travail"
          description="Volume de données actives que le code parcourt en boucle."
          value={workingSetKb}
          onChange={(next) => setWorkingSetKb(next)}
          min={4}
          max={65536}
          step={4}
          formatter={formatWorkingSet}
        />
        <ControlCard
          label="Stride / pas d’accès"
          description="Distance entre deux accès consécutifs (1 → séquentiel)."
          value={stride}
          onChange={(next) => setStride(next)}
          min={1}
          max={256}
          step={1}
          formatter={(v) => `×${v}`}
        />
        <ControlCard
          label="Threads concurrents"
          description="Plus de threads ⇒ compétition sur les caches partagés."
          value={threads}
          onChange={(next) => setThreads(next)}
          min={1}
          max={12}
          step={1}
          formatter={(v) => `${v}`}
        />
        <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white/90 dark:bg-slate-950/50 p-4 shadow-sm flex flex-col gap-3">
          <p className="text-xs font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">Prélecture matérielle</p>
          <label className="inline-flex items-center gap-2 text-sm text-slate-600 dark:text-slate-200">
            <input
              type="checkbox"
              className="h-4 w-4 rounded border-slate-300 text-emerald-600 focus:ring-emerald-500"
              checked={prefetch}
              onChange={(event) => setPrefetch(event.target.checked)}
            />
            Activer la prélecture
          </label>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            La prélecture est bénéfique pour les accès réguliers; sur accès aléatoires, elle gaspille de la bande passante.
          </p>
        </div>
      </div>

      <div className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_320px]">
        <div className="space-y-4">
          <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/60 dark:bg-slate-900/60 p-4 shadow-sm space-y-3">
            <h4 className="text-sm font-semibold text-slate-800 dark:text-slate-200">Répartition des hits</h4>
            <div className="space-y-2">
              {metrics.levels.map((level) => (
                <div key={level.id} className="space-y-1">
                  <div className="flex items-center justify-between text-xs text-slate-600 dark:text-slate-300">
                    <span>{level.label}</span>
                    <span>{(level.hitRate * 100).toFixed(1)} %</span>
                  </div>
                  <div className="h-2 rounded-full bg-slate-200 dark:bg-slate-800">
                    <div
                      className={`${level.color} h-2 rounded-full transition-all`}
                      style={{ width: `${Math.max(4, level.hitRate * 100)}%` }}
                    />
                  </div>
                </div>
              ))}
              <div className="space-y-1">
                <div className="flex items-center justify-between text-xs text-slate-600 dark:text-slate-300">
                  <span>Miss DRAM</span>
                  <span>{(missRate * 100).toFixed(1)} %</span>
                </div>
                <div className="h-2 rounded-full bg-slate-200 dark:bg-slate-800">
                  <div
                    className="h-2 rounded-full bg-rose-400/80"
                    style={{ width: `${Math.max(4, missRate * 100)}%` }}
                  />
                </div>
              </div>
            </div>
          </div>

          <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white/90 dark:bg-slate-950/50 p-4 shadow-sm grid gap-3 md:grid-cols-2">
            <MetricCard
              label="Latence moyenne estimée"
              value={`${metrics.averageLatency.toFixed(1)} ns`}
              caption="Combinaison pondérée hits caches + accès DRAM"
            />
            <MetricCard
              label="Bande passante effective"
              value={`${metrics.effectiveBandwidthGbps.toFixed(1)} Go/s`}
              caption="Hypothèse: ligne de cache 64 B"
            />
          </div>

          <Callout message={buildInsight(hitSummary, missRate, workingSetKb, stride)} />
        </div>

        <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white/90 dark:bg-slate-950/40 p-4 shadow-sm space-y-4">
          <h4 className="text-sm font-semibold text-slate-800 dark:text-slate-200">Profils d’accès</h4>
          <ul className="space-y-2 text-xs text-slate-600 dark:text-slate-300">
            <li><strong>Localité spatiale</strong> : stride 1 exploite les lignes de cache; un stride élevé saute des blocs entiers.</li>
            <li><strong>Localité temporelle</strong> : petits working sets revisitent les mêmes lignes → hits L1/L2.</li>
            <li><strong>Contention</strong> : plusieurs threads partagent L3/DRAM → miss ratio augmente.</li>
            <li><strong>Prélecture</strong> : utile si l’accès est régulier; nuisible sinon.</li>
          </ul>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Cette simulation reste indicative mais permet de raisonner: réduisez l’ensemble de travail « chaud », regroupez les données et préférez des parcours séquentiels pour que les caches fassent leur travail.
          </p>
        </div>
      </div>
    </div>
  )
}

type ControlCardProps = {
  label: string
  description: string
  value: number
  onChange: (next: number) => void
  min: number
  max: number
  step: number
  formatter: (value: number) => string
}

function ControlCard({ label, description, value, onChange, min, max, step, formatter }: ControlCardProps) {
  return (
    <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white/90 dark:bg-slate-950/50 p-4 shadow-sm space-y-3">
      <div>
        <p className="text-xs font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">{label}</p>
        <p className="text-lg font-semibold text-slate-800 dark:text-slate-200">{formatter(value)}</p>
        <p className="text-xs text-slate-500 dark:text-slate-400">{description}</p>
      </div>
      <input
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={(event) => onChange(Number(event.target.value))}
        className="w-full accent-emerald-500"
      />
    </div>
  )
}

type MetricCardProps = {
  label: string
  value: string
  caption: string
}

function MetricCard({ label, value, caption }: MetricCardProps) {
  return (
    <div className="space-y-1 rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-900/60 p-3">
      <p className="text-xs font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">{label}</p>
      <p className="text-xl font-semibold text-slate-800 dark:text-slate-100">{value}</p>
      <p className="text-[11px] text-slate-500 dark:text-slate-400">{caption}</p>
    </div>
  )
}

function buildInsight(
  hits: Array<{ id: string; label: string; hitRate: number }>,
  missRate: number,
  workingSetKb: number,
  stride: number
) {
  const topHit = hits.reduce((best, current) => (current.hitRate > best.hitRate ? current : best), hits[0])
  if (!topHit) {
    return "Réglage insuffisant pour dériver une intuition."
  }
  if (missRate > 0.4) {
    return `La majorité des accès (${(missRate * 100).toFixed(0)}%) finit en DRAM. Réduisez l’ensemble chaud (actuellement ${formatWorkingSet(workingSetKb)}) ou améliorez la localité (stride ${stride}).`
  }
  if (topHit.id === "l1") {
    return `Excellent : ${topHit.label} capture ${(topHit.hitRate * 100).toFixed(0)}% des accès. Le parcours est très local ; privilégiez ce schéma.`
  }
  if (topHit.id === "l3") {
    return `${topHit.label} absorbe ${(topHit.hitRate * 100).toFixed(0)}% des accès mais L1/L2 sont saturés. Songez à bloquer les données (tiling) pour réduire l’ensemble actif.`
  }
  return `${topHit.label} reste dominant, mais ${(missRate * 100).toFixed(0)}% partent en DRAM. Un stride plus faible ou des structures plus compactes pourraient ramener les données en L1.`
}

type CalloutProps = {
  message: string
}

function Callout({ message }: CalloutProps) {
  return (
    <div className="rounded-xl border border-emerald-400/60 bg-emerald-500/10 p-4 shadow-sm">
      <p className="text-sm font-medium text-emerald-700 dark:text-emerald-300">{message}</p>
    </div>
  )
}
