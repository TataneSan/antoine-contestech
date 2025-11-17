"use client"

import { useMemo, useState } from 'react'

type Scenario = {
  id: string
  label: string
  baseline: number
  uplift: number
  sample: number
  alpha: 0.1 | 0.05 | 0.01
  note: string
}

const scenarios: Scenario[] = [
  {
    id: 'ab',
    label: 'A/B testing produit',
    baseline: 10,
    uplift: 1.5,
    sample: 5000,
    alpha: 0.05,
    note: 'Conversion baseline 10 %, on espère +1,5 point avec 5 000 utilisateurs par variante.',
  },
  {
    id: 'email',
    label: 'Campagne email',
    baseline: 25,
    uplift: 3,
    sample: 1200,
    alpha: 0.05,
    note: 'Taux de clic initial 25 %, 1 200 destinataires par version.',
  },
  {
    id: 'medical',
    label: 'Essai clinique',
    baseline: 60,
    uplift: 8,
    sample: 200,
    alpha: 0.01,
    note: 'Réponse au traitement 60 %, protocole plus strict (α = 1 %).',
  },
]

const zAlpha: Record<Scenario['alpha'], number> = {
  0.1: 1.2816,
  0.05: 1.6449,
  0.01: 2.3263,
}

function erf(x: number): number {
  const sign = Math.sign(x)
  const absX = Math.abs(x)
  const t = 1 / (1 + 0.3275911 * absX)
  const y = 1 - (((((1.061405429 * t - 1.453152027) * t) + 1.421413741) * t - 0.284496736) * t + 0.254829592) * t * Math.exp(-absX * absX)
  return sign * y
}

function normalCdf(z: number): number {
  return 0.5 * (1 + erf(z / Math.SQRT2))
}

export function HypothesisPowerExplorer() {
  const [scenario, setScenario] = useState<Scenario>(scenarios[0])
  const [baseline, setBaseline] = useState(scenario.baseline)
  const [uplift, setUplift] = useState(scenario.uplift)
  const [sample, setSample] = useState(scenario.sample)
  const [alpha, setAlpha] = useState<Scenario['alpha']>(scenario.alpha)

  const metrics = useMemo(() => {
    const p0 = baseline / 100
    const p1 = Math.min(0.99, Math.max(0.0001, (baseline + uplift) / 100))
    const n = Math.max(sample, 10)

    const se0 = Math.sqrt((p0 * (1 - p0)) / n)
    const se1 = Math.sqrt((p1 * (1 - p1)) / n)
    const mu1 = (p1 - p0) / se0
    const sigma1 = se1 / se0
    const zCrit = zAlpha[alpha]

    const beta = normalCdf((zCrit - mu1) / sigma1)
    const power = 1 - beta
    const effectSize = p1 - p0
    const snr = effectSize / se0

    return {
      p0,
      p1,
      se0,
      se1,
      mu1,
      sigma1,
      zCrit,
      beta,
      power,
      effectSize,
      snr,
    }
  }, [alpha, baseline, uplift, sample])

  return (
    <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white/80 dark:bg-slate-900/60 backdrop-blur p-5 space-y-5">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <h3 className="text-lg font-semibold text-slate-900 dark:text-slate-100">Explorer la puissance statistique</h3>
          <p className="text-sm text-slate-600 dark:text-slate-300 max-w-xl">
            Ajustez taille d’échantillon, taux de base et uplift attendu. L’outil estime la puissance d’un test unilatéral sur une proportion (approximation normale).
          </p>
        </div>
        <div className="sm:w-64">
          <label className="block text-sm font-medium text-slate-700 dark:text-slate-200">Scénario</label>
          <select
            value={scenario.id}
            onChange={(event) => {
              const next = scenarios.find((candidate) => candidate.id === event.target.value) ?? scenarios[0]
              setScenario(next)
              setBaseline(next.baseline)
              setUplift(next.uplift)
              setSample(next.sample)
              setAlpha(next.alpha)
            }}
            className="mt-1 w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-white/90 dark:bg-slate-900 px-3 py-2 text-sm"
          >
            {scenarios.map((candidate) => (
              <option key={candidate.id} value={candidate.id}>
                {candidate.label}
              </option>
            ))}
          </select>
          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">{scenario.note}</p>
        </div>
      </div>

      <div className="grid gap-4 md:grid-cols-4">
        <label className="space-y-1 text-sm">
          <span className="flex items-center justify-between text-slate-700 dark:text-slate-200">
            Taux de base
            <strong>{baseline.toFixed(1)}%</strong>
          </span>
          <input type="range" min={1} max={80} step={0.5} value={baseline} onChange={(event) => setBaseline(Number(event.target.value))} className="w-full accent-emerald-500" />
        </label>
        <label className="space-y-1 text-sm">
          <span className="flex items-center justify-between text-slate-700 dark:text-slate-200">
            Uplift attendu
            <strong>{uplift.toFixed(1)} pts</strong>
          </span>
          <input type="range" min={0.2} max={20} step={0.2} value={uplift} onChange={(event) => setUplift(Number(event.target.value))} className="w-full accent-blue-500" />
        </label>
        <label className="space-y-1 text-sm">
          <span className="flex items-center justify-between text-slate-700 dark:text-slate-200">
            N par groupe
            <strong>{sample}</strong>
          </span>
          <input type="range" min={50} max={10000} step={50} value={sample} onChange={(event) => setSample(Number(event.target.value))} className="w-full accent-violet-500" />
        </label>
        <label className="space-y-1 text-sm">
          <span className="flex items-center justify-between text-slate-700 dark:text-slate-200">
            α (unilatéral)
            <strong>{alpha * 100}%</strong>
          </span>
          <select value={alpha} onChange={(event) => setAlpha(Number(event.target.value) as Scenario['alpha'])} className="w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-white/80 dark:bg-slate-900 px-3 py-2">
            <option value={0.1}>10 %</option>
            <option value={0.05}>5 %</option>
            <option value={0.01}>1 %</option>
          </select>
        </label>
      </div>

      <div className="grid gap-4 md:grid-cols-3">
        <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-100/60 dark:bg-slate-900/60 px-4 py-4">
          <h4 className="text-sm font-semibold text-slate-800 dark:text-slate-100">Résultat</h4>
          <dl className="mt-2 space-y-2 text-sm text-slate-600 dark:text-slate-300">
            <div className="flex items-center justify-between">
              <dt>Puissance estimée</dt>
              <dd className="text-base font-semibold text-emerald-600 dark:text-emerald-300">{(metrics.power * 100).toFixed(1)}%</dd>
            </div>
            <div className="flex items-center justify-between">
              <dt>Risque β (faux négatif)</dt>
              <dd className="text-base font-semibold text-rose-600 dark:text-rose-300">{(metrics.beta * 100).toFixed(1)}%</dd>
            </div>
            <div className="flex items-center justify-between">
              <dt>Signal / bruit</dt>
              <dd className="text-base font-semibold text-slate-800 dark:text-slate-100">{metrics.snr.toFixed(2)}</dd>
            </div>
          </dl>
          <p className="mt-3 text-xs text-slate-500 dark:text-slate-400">
            Un test puissant (&gt;80 %) réduit la probabilité de passer à côté d’un effet réel. Sinon, augmentez N ou acceptez une marge de décision plus large.
          </p>
        </div>
        <div className="rounded-xl border border-slate-200 dark:border-slate-800 px-4 py-4">
          <h4 className="text-sm font-semibold text-slate-800 dark:text-slate-100">Hypothèses</h4>
          <ul className="mt-2 space-y-2 text-sm text-slate-600 dark:text-slate-300">
            <li>Taux H0 (p₀) : {(metrics.p0 * 100).toFixed(1)}%</li>
            <li>Taux H1 (p₁) : {(metrics.p1 * 100).toFixed(1)}%</li>
            <li>Seuil critique zα : {metrics.zCrit.toFixed(2)}</li>
            <li>Distribution sous H1 : µ ≈ {metrics.mu1.toFixed(2)}, σ ≈ {metrics.sigma1.toFixed(2)}</li>
          </ul>
        </div>
        <div className="rounded-xl border border-dashed border-slate-300 dark:border-slate-700 bg-white/40 dark:bg-slate-900/40 px-4 py-4">
          <h4 className="text-sm font-semibold text-slate-800 dark:text-slate-100">Conseils</h4>
          <ul className="mt-2 space-y-2 text-xs text-slate-500 dark:text-slate-400">
            <li>Pour doubler la puissance, il faut souvent plus que doubler N (effet √N).</li>
            <li>Si l’uplift attendu est incertain, simulez un scénario pessimiste.</li>
            <li>Contrôlez les métriques business (taille d’effet) en plus de la p-value.</li>
          </ul>
        </div>
      </div>
    </div>
  )
}
