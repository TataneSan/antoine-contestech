"use client"

import { useMemo, useState } from 'react'
import { motion } from 'framer-motion'

type Step = {
  title: string
  description: string
  duration: string
  traffic: string
  risk: 'faible' | 'modéré' | 'élevé'
}

type Scenario = {
  id: string
  name: string
  summary: string
  steps: Step[]
  guardrails: string[]
  metrics: { label: string; value: string }[]
}

const riskColor: Record<Step['risk'], string> = {
  faible: 'bg-emerald-500/20 text-emerald-600 dark:text-emerald-300',
  modéré: 'bg-amber-500/20 text-amber-600 dark:text-amber-300',
  élevé: 'bg-rose-500/20 text-rose-600 dark:text-rose-300',
}

const scenarios: Scenario[] = [
  {
    id: 'canary',
    name: 'Canary progressif',
    summary: 'Déployer graduellement une nouvelle version sur un faible pourcentage de trafic, avec métriques serrées.',
    steps: [
      { title: 'Pré-production', description: 'Tests automatisés + smoke tests manuels sur un environnement miroir.', duration: '15 min', traffic: '0 %', risk: 'faible' },
      { title: 'Canary 5 %', description: 'Routage partiel via feature flag/proxy. Surveiller erreurs, latence, saturation.', duration: '10 min', traffic: '5 %', risk: 'modéré' },
      { title: 'Canary 25 %', description: 'Augmenter le trafic si les métriques restent dans les seuils.', duration: '10 min', traffic: '25 %', risk: 'modéré' },
      { title: 'Généralisation', description: 'Passage à 100 %, suivi post-déploiement pendant 30 minutes.', duration: '30 min', traffic: '100 %', risk: 'modéré' },
    ],
    guardrails: ['SLO erreur < 1 %', 'Latence p95 < +10 %', 'Pas de régressions dans les dashboards business'],
    metrics: [
      { label: 'Temps total', value: '≈ 1 h' },
      { label: 'Rollback', value: 'instantané via flag/proxy' },
      { label: 'Automation', value: 'GitOps + analyse métriques' },
    ],
  },
  {
    id: 'bluegreen',
    name: 'Blue / Green',
    summary: 'Deux environnements identiques, bascule de trafic atomique, rollback instantané.',
    steps: [
      { title: 'Blue actif', description: 'Version N sert 100 % du trafic. Green est prêt en arrière-plan.', duration: 'continue', traffic: 'Blue: 100 %', risk: 'faible' },
      { title: 'Smoke sur Green', description: 'Tests automatisés, migrations en lecture seule.', duration: '10 min', traffic: 'Green: 0 %', risk: 'faible' },
      { title: 'Bascule DNS/ALB', description: 'Basculer routeur / load balancer vers Green.', duration: 'quelques secondes', traffic: 'Green: 100 %', risk: 'modéré' },
      { title: 'Observabilité renforcée', description: 'Surveiller 15 min ; garder Blue chaud pour rollback immédiat.', duration: '15 min', traffic: 'Blue: 0 % (standby)', risk: 'modéré' },
    ],
    guardrails: ['Migration DB compatible en lecture', 'Bascule atomique (infra as code)', 'Monitorer erreurs 5xx et saturations'],
    metrics: [
      { label: 'Temps total', value: '≈ 30 min' },
      { label: 'Rollback', value: 'immédiat (reverse switch)' },
      { label: 'Automation', value: 'Terraform + pipelines' },
    ],
  },
  {
    id: 'rolling',
    name: 'Rolling update',
    summary: 'Remplacement lot par lot des instances, utile quand on n’a pas de double environnement.',
    steps: [
      { title: 'Batch 1', description: 'Drainage trafic, remplacement 20 % des instances.', duration: '5 min', traffic: '80 %', risk: 'modéré' },
      { title: 'Batch 2', description: 'Répéter en surveillant les métriques; rollback partiel possible.', duration: '5 min', traffic: '80 %', risk: 'modéré' },
      { title: 'Batch final', description: 'Dernier lot, vérifier que les migrations sont terminées.', duration: '5 min', traffic: '100 %', risk: 'élevé' },
      { title: 'Validation finale', description: 'Tests end-to-end ciblés, supervision rapprochée.', duration: '15 min', traffic: '100 %', risk: 'modéré' },
    ],
    guardrails: ['Limiter la durée d’indisponibilité par instance', 'Alerte automatique en cas de dégradation SLO', 'Prévoir rollback batch précédent'],
    metrics: [
      { label: 'Temps total', value: '≈ 30-40 min' },
      { label: 'Rollback', value: 'lot précédent' },
      { label: 'Automation', value: 'Orchestrateur (Argo, Spinnaker...)' },
    ],
  },
]

export function DeploymentStrategyTimeline() {
  const [scenario, setScenario] = useState<Scenario>(scenarios[0])
  const [activeStep, setActiveStep] = useState(0)

  const indicator = useMemo(() => ((activeStep + 1) / scenario.steps.length) * 100, [activeStep, scenario.steps.length])

  return (
    <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white/80 dark:bg-slate-900/60 backdrop-blur p-5 space-y-5">
      <div className="flex flex-col gap-3 md:flex-row md:items-start md:justify-between">
        <div>
          <h3 className="text-lg font-semibold text-slate-900 dark:text-slate-100">Stratégies de déploiement</h3>
          <p className="text-sm text-slate-600 dark:text-slate-300 max-w-xl">Choisissez une approche (canary, blue/green, rolling) et suivez les étapes clés, les volumes de trafic et les garde-fous.</p>
        </div>
        <div className="flex gap-2">
          {scenarios.map((option) => (
            <button
              key={option.id}
              type="button"
              onClick={() => {
                setScenario(option)
                setActiveStep(0)
              }}
              className={`rounded-lg border px-3 py-2 text-sm transition ${
                option.id === scenario.id
                  ? 'border-emerald-500 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300'
                  : 'border-slate-200 dark:border-slate-700 bg-white/40 dark:bg-slate-900/40 text-slate-600 dark:text-slate-300'
              }`}
            >
              {option.name}
            </button>
          ))}
        </div>
      </div>

      <p className="text-sm text-slate-600 dark:text-slate-300">{scenario.summary}</p>

      <div className="space-y-3">
        <div className="h-2 w-full rounded-full bg-slate-200 dark:bg-slate-800 overflow-hidden">
          <motion.div
            key={scenario.id}
            initial={{ width: 0 }}
            animate={{ width: `${indicator}%` }}
            transition={{ duration: 0.4 }}
            className="h-full bg-gradient-to-r from-emerald-400 via-blue-500 to-violet-500"
          />
        </div>
        <div className="grid gap-4 md:grid-cols-2">
          {scenario.steps.map((step, index) => (
            <button
              key={step.title}
              type="button"
              onClick={() => setActiveStep(index)}
              className={`rounded-2xl border px-4 py-4 text-left transition ${
                index === activeStep
                  ? 'border-blue-500 bg-blue-500/10 shadow-sm'
                  : 'border-slate-200 dark:border-slate-800 bg-white/40 dark:bg-slate-900/40'
              }`}
            >
              <div className="flex items-center justify-between gap-2">
                <div className="text-sm font-semibold text-slate-800 dark:text-slate-100">{index + 1}. {step.title}</div>
                <span className={`rounded-full px-2 py-0.5 text-[11px] font-medium ${riskColor[step.risk]}`}>Risque {step.risk}</span>
              </div>
              <p className="mt-2 text-sm text-slate-600 dark:text-slate-300">{step.description}</p>
              <div className="mt-3 flex flex-wrap gap-3 text-xs text-slate-500 dark:text-slate-400">
                <span>Durée : <strong className="text-slate-700 dark:text-slate-200">{step.duration}</strong></span>
                <span>Trafic : <strong className="text-slate-700 dark:text-slate-200">{step.traffic}</strong></span>
              </div>
            </button>
          ))}
        </div>
      </div>

      <div className="grid gap-4 md:grid-cols-[2fr_1fr]">
        <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-100/60 dark:bg-slate-900/60 px-4 py-4">
          <h4 className="text-sm font-semibold text-slate-800 dark:text-slate-100">Garde-fous critiques</h4>
          <ul className="mt-2 space-y-2 text-sm text-slate-600 dark:text-slate-300">
            {scenario.guardrails.map((item) => (
              <li key={item} className="flex items-start gap-2">
                <span className="mt-1 h-2 w-2 rounded-full bg-emerald-500" />
                <span>{item}</span>
              </li>
            ))}
          </ul>
        </div>
        <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white/50 dark:bg-slate-900/40 px-4 py-4">
          <h4 className="text-sm font-semibold text-slate-800 dark:text-slate-100">Indicateurs</h4>
          <ul className="mt-2 space-y-2 text-sm text-slate-600 dark:text-slate-300">
            {scenario.metrics.map((metric) => (
              <li key={metric.label} className="flex items-center justify-between">
                <span>{metric.label}</span>
                <span className="font-medium text-slate-800 dark:text-slate-100">{metric.value}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  )
}
