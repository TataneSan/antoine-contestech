"use client"

import { useMemo, useState } from 'react'

const presets = [
  {
    id: 'depistage',
    label: 'Dépistage maladie rare',
    prevalence: 1,
    sensitivity: 99,
    specificity: 99,
    note: "Population générale, test très sensible mais faible prévalence.",
  },
  {
    id: 'incident',
    label: 'Détection d’incident en prod',
    prevalence: 8,
    sensitivity: 92,
    specificity: 96,
    note: "Alerting sur logs/metrics : nombreux faux positifs possibles.",
  },
  {
    id: 'fraude',
    label: 'Scoring fraude e-commerce',
    prevalence: 3,
    sensitivity: 85,
    specificity: 97,
    note: "Transactions suspicieuses rares ; équilibre précision/rappel.",
  },
]

type SliderProps = {
  label: string
  value: number
  onChange: (value: number) => void
  min?: number
  max?: number
  step?: number
  suffix?: string
}

function Slider({ label, value, onChange, min = 0, max = 100, step = 1, suffix = '%' }: SliderProps) {
  return (
    <label className="block space-y-1">
      <div className="flex items-center justify-between text-sm font-medium text-slate-700 dark:text-slate-200">
        <span>{label}</span>
        <span>{value.toFixed(1)}{suffix}</span>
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
    </label>
  )
}

function formatPercent(value: number) {
  return `${(value * 100).toFixed(1)} %`
}

export function ProbabilityBayesExplorer() {
  const [scenario, setScenario] = useState(presets[0])
  const [prevalence, setPrevalence] = useState(scenario.prevalence)
  const [sensitivity, setSensitivity] = useState(scenario.sensitivity)
  const [specificity, setSpecificity] = useState(scenario.specificity)

  const metrics = useMemo(() => {
    const prev = prevalence / 100
    const sens = sensitivity / 100
    const spec = specificity / 100

    const tp = prev * sens
    const fn = prev * (1 - sens)
    const tn = (1 - prev) * spec
    const fp = (1 - prev) * (1 - spec)

    const positive = tp + fp
    const negative = tn + fn

    const ppv = positive > 0 ? tp / positive : 0
    const npv = negative > 0 ? tn / negative : 0

    const lift = prev > 0 ? ppv / prev : 0

    return {
      tp,
      fp,
      tn,
      fn,
      ppv,
      npv,
      lift,
      baseRate: prev,
      positive,
      negative,
    }
  }, [prevalence, sensitivity, specificity])

  const rows = [
    { label: 'Test + & malade', value: metrics.tp },
    { label: 'Test + & sain', value: metrics.fp },
    { label: 'Test − & sain', value: metrics.tn },
    { label: 'Test − & malade', value: metrics.fn },
  ]

  return (
    <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white/80 dark:bg-slate-900/60 backdrop-blur p-5 space-y-4">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h3 className="text-lg font-semibold text-slate-900 dark:text-slate-100">Explorer le théorème de Bayes</h3>
          <p className="text-sm text-slate-600 dark:text-slate-300 max-w-xl">
            Ajustez prévalence, sensibilité et spécificité. Observez le taux de vrais positifs parmi les tests positifs
            (précision) et l’impact du taux de base.
          </p>
        </div>
        <div className="sm:w-64">
          <label className="block text-sm font-medium text-slate-700 dark:text-slate-200">Scénario</label>
          <select
            className="mt-1 w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-white/90 dark:bg-slate-900 px-3 py-2 text-sm"
            value={scenario.id}
            onChange={(event) => {
              const next = presets.find((preset) => preset.id === event.target.value) ?? presets[0]
              setScenario(next)
              setPrevalence(next.prevalence)
              setSensitivity(next.sensitivity)
              setSpecificity(next.specificity)
            }}
          >
            {presets.map((preset) => (
              <option key={preset.id} value={preset.id}>
                {preset.label}
              </option>
            ))}
          </select>
          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">{scenario.note}</p>
        </div>
      </div>

      <div className="grid gap-4 md:grid-cols-3">
        <Slider label="Prévalence" value={prevalence} onChange={setPrevalence} step={0.1} />
        <Slider label="Sensibilité" value={sensitivity} onChange={setSensitivity} step={0.1} />
        <Slider label="Spécificité" value={specificity} onChange={setSpecificity} step={0.1} />
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        <div className="rounded-xl border border-slate-200 dark:border-slate-800 p-4">
          <h4 className="text-sm font-semibold text-slate-800 dark:text-slate-200">Prédictivité du test</h4>
          <dl className="mt-3 grid grid-cols-2 gap-3 text-sm">
            <div className="rounded-lg bg-emerald-500/10 px-3 py-2">
              <dt className="text-xs uppercase tracking-wide text-emerald-500">PPV (Précision)</dt>
              <dd className="text-base font-semibold text-slate-900 dark:text-slate-100">{formatPercent(metrics.ppv)}</dd>
            </div>
            <div className="rounded-lg bg-sky-500/10 px-3 py-2">
              <dt className="text-xs uppercase tracking-wide text-sky-500">NPV</dt>
              <dd className="text-base font-semibold text-slate-900 dark:text-slate-100">{formatPercent(metrics.npv)}</dd>
            </div>
            <div className="rounded-lg bg-violet-500/10 px-3 py-2">
              <dt className="text-xs uppercase tracking-wide text-violet-500">Taux de base</dt>
              <dd className="text-base font-semibold text-slate-900 dark:text-slate-100">{formatPercent(metrics.baseRate)}</dd>
            </div>
            <div className="rounded-lg bg-amber-500/10 px-3 py-2">
              <dt className="text-xs uppercase tracking-wide text-amber-500">Lift vs taux de base</dt>
              <dd className="text-base font-semibold text-slate-900 dark:text-slate-100">×{metrics.lift.toFixed(2)}</dd>
            </div>
          </dl>
          <p className="mt-3 text-xs text-slate-500 dark:text-slate-400">
            PPV = P(malade | test +). Même un test très précis peut avoir un PPV faible si la prévalence est minime : c’est le piège classique du taux de base.
          </p>
        </div>
        <div className="rounded-xl border border-slate-200 dark:border-slate-800 p-4">
          <h4 className="text-sm font-semibold text-slate-800 dark:text-slate-200">Table de contingence (pour 10 000 personnes)</h4>
          <div className="mt-3 grid grid-cols-2 gap-2 text-sm">
            {rows.map((row) => (
              <div key={row.label} className="rounded-lg bg-slate-100/70 dark:bg-slate-800/60 px-3 py-2">
                <div className="text-xs text-slate-500 dark:text-slate-400">{row.label}</div>
                <div className="text-base font-semibold text-slate-900 dark:text-slate-100">
                  {Math.round(row.value * 10000).toLocaleString('fr-FR')}
                </div>
              </div>
            ))}
          </div>
          <p className="mt-3 text-xs text-slate-500 dark:text-slate-400">
            Les volumes absolus aident à expliquer la surprise des faux positifs. Comparez toujours le nombre de tests positifs ({Math.round(metrics.positive * 10000)})
            au nombre réel de cas ({Math.round(metrics.tp * 10000)}).
          </p>
        </div>
      </div>
    </div>
  )
}
