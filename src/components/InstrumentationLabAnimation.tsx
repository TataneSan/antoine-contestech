"use client"

import { useEffect, useMemo, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'

type BenchElementId = 'psu' | 'dut' | 'scope' | 'logger'

type WaveDescriptor = {
  amplitude: number
  frequency: number
  noise: number
  square?: number
  duty?: number
  offset?: number
}

type TimelineReading = {
  label: string
  value: string
  unit: string
}

type TimelineStep = {
  title: string
  detail: string
  focus: BenchElementId
  duration: number
  readings: TimelineReading[]
  wave: WaveDescriptor
}

type Scenario = {
  id: string
  name: string
  description: string
  accent: string
  timeline: TimelineStep[]
}

const benchElements: { id: BenchElementId; title: string; tagline: string; gradient: string }[] = [
  { id: 'psu', title: 'Alimentation', tagline: 'Limitation & rampes programmables', gradient: 'from-amber-400 to-orange-500' },
  { id: 'dut', title: 'Carte en test', tagline: 'Capteurs, FPGA, instrumentation', gradient: 'from-emerald-400 to-teal-500' },
  { id: 'scope', title: 'Oscilloscope', tagline: '200 MHz · 2 GSa/s · trigger avancé', gradient: 'from-sky-400 to-indigo-500' },
  { id: 'logger', title: 'Data logger', tagline: 'Scripts, corrélations et rapports', gradient: 'from-fuchsia-400 to-purple-500' },
]

const scenarios: Scenario[] = [
  {
    id: 'analog',
    name: 'Mise au point analogique',
    description:
      'On vérifie l’alimentation, on sonde l’étage analogique puis on capture des séries temporelles pour caractériser bruit et dérive.',
    accent: 'from-emerald-500 via-sky-500 to-indigo-500',
    timeline: [
      {
        title: 'Limiter l’alimentation',
        detail: 'Réglage des limites, surveillance du courant d’appel et mesure du ripple en sortie.',
        focus: 'psu',
        duration: 2800,
        readings: [
          { label: 'Tension', value: '5.00', unit: 'V' },
          { label: 'Courant', value: '120', unit: 'mA' },
          { label: 'Ripple', value: '12', unit: 'mVpp' },
        ],
        wave: { amplitude: 0.18, frequency: 1.2, noise: 0.04, offset: 0, square: 0.1, duty: 0.5 },
      },
      {
        title: 'Observer l’AOP',
        detail: 'Mesure en AC couplé avec sonde x10 : on contrôle la bande passante et le bruit de sortie.',
        focus: 'scope',
        duration: 2600,
        readings: [
          { label: 'Gain', value: '+12.4', unit: 'dB' },
          { label: 'Bande', value: '480', unit: 'kHz' },
          { label: 'Bruit', value: '280', unit: 'µV RMS' },
        ],
        wave: { amplitude: 0.35, frequency: 2.4, noise: 0.08, offset: 0, square: 0.2, duty: 0.35 },
      },
      {
        title: 'Logger 1 minute',
        detail: 'Acquisition lente synchronisée avec la température ambiante, export automatique CSV.',
        focus: 'logger',
        duration: 2400,
        readings: [
          { label: 'Drift', value: '+0.4', unit: 'mV/min' },
          { label: 'Temp', value: '24.6', unit: '°C' },
          { label: 'Échantillons', value: '3.6', unit: 'kpts' },
        ],
        wave: { amplitude: 0.12, frequency: 0.6, noise: 0.02, offset: 0.5 },
      },
    ],
  },
  {
    id: 'power',
    name: 'Validation puissance',
    description:
      'On cadence un pont en H, on contrôle les fronts de commutation et on consigne les températures critiques.',
    accent: 'from-amber-500 via-orange-500 to-rose-500',
    timeline: [
      {
        title: 'Montée progressive',
        detail: 'Augmentation lente de la tension d’alimentation tout en surveillant le courant absorbé.',
        focus: 'psu',
        duration: 2600,
        readings: [
          { label: 'Vbus', value: '18.0', unit: 'V' },
          { label: 'Courant', value: '2.2', unit: 'A' },
          { label: 'dI/dt', value: '4.5', unit: 'A/ms' },
        ],
        wave: { amplitude: 0.4, frequency: 0.8, noise: 0.05, offset: 0.2, square: 0.35, duty: 0.6 },
      },
      {
        title: 'Capture des fronts PWM',
        detail: 'Trigger sur front montant, mesure du temps de montée et des oscillations parasites.',
        focus: 'scope',
        duration: 2500,
        readings: [
          { label: 'tr', value: '38', unit: 'ns' },
          { label: 'Overshoot', value: '7.5', unit: '%' },
          { label: 'Jitter', value: '5.2', unit: 'ns' },
        ],
        wave: { amplitude: 0.6, frequency: 4.2, noise: 0.07, square: 0.55, duty: 0.45 },
      },
      {
        title: 'Supervision thermique',
        detail: 'Le data logger récupère les sondes thermiques, compare au seuil et alerte en cas de dérive.',
        focus: 'logger',
        duration: 2700,
        readings: [
          { label: 'MOSFET', value: '72.5', unit: '°C' },
          { label: 'Bobine', value: '66.1', unit: '°C' },
          { label: 'Delta', value: '+1.4', unit: '°C/min' },
        ],
        wave: { amplitude: 0.08, frequency: 0.35, noise: 0.015, offset: 0.8 },
      },
    ],
  },
  {
    id: 'emi',
    name: 'Diagnostic EMI',
    description:
      'Séquences d’allumage, observation des perturbations et corrélation avec les journaux système.',
    accent: 'from-violet-500 via-fuchsia-500 to-sky-500',
    timeline: [
      {
        title: 'Séquence d’allumage',
        detail: 'On chronomètre la montée des rails et on identifie les fausses commutations.',
        focus: 'dut',
        duration: 2500,
        readings: [
          { label: 'Rail 1', value: '3.30', unit: 'V' },
          { label: 'Rail 2', value: '1.20', unit: 'V' },
          { label: 'Delta', value: '3.1', unit: 'ms' },
        ],
        wave: { amplitude: 0.3, frequency: 1.5, noise: 0.05, square: 0.25, duty: 0.4, offset: 0.2 },
      },
      {
        title: 'Analyse EMI',
        detail: 'Spectre temps réel : on observe les harmoniques et les rebonds de masse.',
        focus: 'scope',
        duration: 2800,
        readings: [
          { label: 'Pic', value: '-48', unit: 'dBm' },
          { label: 'H3', value: '-62', unit: 'dBm' },
          { label: 'RBW', value: '120', unit: 'kHz' },
        ],
        wave: { amplitude: 0.25, frequency: 3.6, noise: 0.1, square: 0.15, duty: 0.5 },
      },
      {
        title: 'Corrélation logs',
        detail: 'Export horodaté vers le logger pour associer chaque événement EMI à la trace logicielle.',
        focus: 'logger',
        duration: 2400,
        readings: [
          { label: 'Événements', value: '42', unit: 'flags' },
          { label: 'Sync', value: '±80', unit: 'µs' },
          { label: 'Packet', value: '2.5', unit: 'kB/s' },
        ],
        wave: { amplitude: 0.1, frequency: 0.9, noise: 0.02, offset: 0.65 },
      },
    ],
  },
]

const createWavePath = (wave: WaveDescriptor | undefined): string => {
  if (!wave) return ''
  const commands: string[] = []
  const steps = 160
  for (let i = 0; i <= steps; i++) {
    const t = i / steps
    const sine = Math.sin(2 * Math.PI * wave.frequency * t)
    const harmonic = Math.sin(2 * Math.PI * wave.frequency * 3 * t + 0.6)
    const square = wave.square
      ? wave.square * (((t * wave.frequency) % 1) < (wave.duty ?? 0.5) ? 1 : -1)
      : 0
    const noise = wave.noise * Math.sin(2 * Math.PI * wave.frequency * 5 * t + 1.4)
    const value = (wave.offset ?? 0) + wave.amplitude * sine + wave.amplitude * 0.35 * harmonic + square + noise
    const x = (t * 100).toFixed(2)
    const y = (25 - value * 12).toFixed(2)
    commands.push(`${i === 0 ? 'M' : 'L'}${x},${y}`)
  }
  return commands.join(' ')
}

export function InstrumentationLabAnimation() {
  const [scenarioId, setScenarioId] = useState<Scenario['id']>('analog')
  const [stepIndex, setStepIndex] = useState(0)
  const [stepProgress, setStepProgress] = useState(0)

  const scenario = useMemo(() => scenarios.find((item) => item.id === scenarioId) ?? scenarios[0], [scenarioId])
  const currentStep = scenario.timeline[stepIndex] ?? scenario.timeline[0]
  const wavePath = useMemo(() => createWavePath(currentStep?.wave), [currentStep])

  useEffect(() => {
    if (!scenario.timeline.length) return
    setStepIndex(0)
    setStepProgress(0)
    let cancelled = false
    let timer: ReturnType<typeof setTimeout> | null = null

    const schedule = (index: number) => {
      if (cancelled) return
      const duration = scenario.timeline[index].duration
      timer = setTimeout(() => {
        const next = (index + 1) % scenario.timeline.length
        setStepIndex(next)
        setStepProgress(0)
        schedule(next)
      }, duration)
    }

    schedule(0)

    return () => {
      cancelled = true
      if (timer) clearTimeout(timer)
    }
  }, [scenario])

  useEffect(() => {
    let frame: number
    const duration = scenario.timeline[stepIndex]?.duration ?? 1
    const start = performance.now()

    const loop = () => {
      const now = performance.now()
      const ratio = Math.min(1, (now - start) / duration)
      setStepProgress(ratio)
      if (ratio < 1) {
        frame = requestAnimationFrame(loop)
      }
    }

    frame = requestAnimationFrame(loop)
    return () => cancelAnimationFrame(frame)
  }, [scenario, stepIndex])

  const totalDuration = useMemo(() => scenario.timeline.reduce((sum, step) => sum + step.duration, 0), [scenario])
  const elapsedBefore = useMemo(
    () => scenario.timeline.slice(0, stepIndex).reduce((sum, step) => sum + step.duration, 0),
    [scenario, stepIndex]
  )
  const timelineProgress = totalDuration
    ? (elapsedBefore + stepProgress * (scenario.timeline[stepIndex]?.duration ?? 0)) / totalDuration
    : 0

  return (
    <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950 shadow-xl overflow-hidden">
      <div className={`px-4 py-3 bg-gradient-to-r ${scenario.accent} text-white`}>
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-3">
          <div className="max-w-2xl">
            <p className="text-xs uppercase tracking-widest text-white/70">Banc de mesure orchestré</p>
            <h3 className="text-lg font-semibold">{scenario.name}</h3>
            <p className="text-sm text-white/85">{scenario.description}</p>
          </div>
          <div className="flex gap-2">
            {scenarios.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => setScenarioId(item.id)}
                className={`rounded-full border px-3 py-1 text-xs font-semibold transition-colors ${
                  scenario.id === item.id
                    ? 'border-white/80 bg-white/20 text-white shadow'
                    : 'border-white/40 text-white/70 hover:bg-white/10'
                }`}
              >
                {item.name}
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className="grid gap-6 p-6 xl:grid-cols-[1.05fr_0.95fr]">
        <div className="space-y-4">
          <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/80 dark:bg-slate-900/60 p-4">
            <h4 className="text-sm font-semibold text-slate-700 dark:text-slate-100 mb-3">Modules du banc</h4>
            <div className="grid gap-3 sm:grid-cols-2">
              {benchElements.map((element) => {
                const isActive = currentStep?.focus === element.id
                return (
                  <motion.div
                    key={element.id}
                    layout
                    className={`relative overflow-hidden rounded-xl border p-3 text-sm transition-all ${
                      isActive
                        ? 'border-transparent shadow-lg shadow-slate-900/20'
                        : 'border-slate-200 dark:border-slate-700 bg-white/80 dark:bg-slate-900/60'
                    }`}
                  >
                    <div className={`absolute inset-0 opacity-70 ${isActive ? `bg-gradient-to-br ${element.gradient}` : ''}`} />
                    <div className="relative space-y-1">
                      <p className={`text-xs uppercase tracking-wide font-semibold ${isActive ? 'text-white' : 'text-slate-500 dark:text-slate-400'}`}>
                        {element.title}
                      </p>
                      <p className={`text-sm font-semibold ${isActive ? 'text-white' : 'text-slate-800 dark:text-slate-100'}`}>
                        {isActive ? currentStep?.title : element.tagline}
                      </p>
                      <p className={`text-xs leading-snug ${isActive ? 'text-white/80' : 'text-slate-500 dark:text-slate-300'}`}>
                        {isActive ? currentStep?.detail : 'Disponible et synchronisé sur le réseau du labo.'}
                      </p>
                    </div>
                  </motion.div>
                )
              })}
            </div>
          </div>

          <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4">
            <h4 className="text-sm font-semibold text-slate-700 dark:text-slate-100 mb-3">Séquence opératoire</h4>
            <div className="flex items-center gap-3 text-xs text-slate-500 dark:text-slate-400">
              <span>Progression</span>
              <div className="relative h-2 flex-1 rounded-full bg-slate-200 dark:bg-slate-800">
                <motion.span
                  className="absolute inset-y-0 rounded-full bg-gradient-to-r from-emerald-500 via-sky-500 to-fuchsia-500"
                  animate={{ width: `${Math.min(100, timelineProgress * 100)}%` }}
                  transition={{ duration: 0.4, ease: 'easeInOut' }}
                />
              </div>
              <span>{Math.round(timelineProgress * 100)}%</span>
            </div>
            <ul className="mt-4 space-y-2">
              {scenario.timeline.map((step, index) => {
                const isActive = currentStep?.title === step.title
                return (
                  <li
                    key={step.title}
                    className={`rounded-lg border px-3 py-2 text-sm transition-colors ${
                      isActive
                        ? 'border-emerald-500/60 bg-emerald-50 dark:bg-emerald-900/30 text-emerald-800 dark:text-emerald-100'
                        : 'border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900/60 text-slate-600 dark:text-slate-300'
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <span className="font-semibold">{step.title}</span>
                      <span className="text-xs">{Math.round(step.duration / 100) / 10}s</span>
                    </div>
                    {isActive && (
                      <AnimatePresence mode="wait">
                        <motion.p
                          key={`${step.title}-detail`}
                          initial={{ opacity: 0, y: -4 }}
                          animate={{ opacity: 1, y: 0 }}
                          exit={{ opacity: 0, y: 4 }}
                          className="mt-1 text-xs leading-snug text-emerald-800/80 dark:text-emerald-100/80"
                        >
                          {step.detail}
                        </motion.p>
                      </AnimatePresence>
                    )}
                  </li>
                )
              })}
            </ul>
          </div>
        </div>

        <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-900/95 text-white p-5 space-y-4">
          <div className="space-y-1">
            <p className="text-xs uppercase tracking-widest text-white/60">Acquisition en cours</p>
            <h4 className="text-lg font-semibold">{currentStep?.title}</h4>
            <p className="text-sm text-white/70">{currentStep?.detail}</p>
          </div>

          <div className="relative h-48 rounded-xl border border-white/10 bg-gradient-to-br from-slate-900 via-slate-950 to-slate-900 overflow-hidden">
            <svg viewBox="0 0 100 50" className="absolute inset-0 h-full w-full text-emerald-300">
              <motion.path
                d={wavePath}
                fill="none"
                stroke="currentColor"
                strokeWidth={1.8}
                strokeLinecap="round"
                initial={{ pathLength: 0 }}
                animate={{ pathLength: 1 }}
                transition={{ duration: 1.6, ease: 'easeInOut' }}
              />
            </svg>
            <div className="absolute top-2 right-3 text-xs text-white/60 uppercase tracking-wide">Oscilloscope virtuel</div>
            <div className="absolute bottom-2 left-3 text-[10px] text-white/60">
              <span className="mr-3">Δt = {Math.round((currentStep?.duration ?? 0) / 100) / 10}s</span>
              <span>{currentStep?.focus === 'scope' ? 'Couplage AC' : 'Couplage DC'}</span>
            </div>
          </div>

          <div className="grid gap-3 sm:grid-cols-3 text-sm">
            {currentStep?.readings.map((reading) => (
              <div key={reading.label} className="rounded-lg border border-white/10 bg-white/5 px-3 py-2">
                <p className="text-[10px] uppercase tracking-wide text-white/60">{reading.label}</p>
                <p className="text-lg font-semibold text-white">{reading.value}</p>
                <p className="text-xs text-white/60">{reading.unit}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}
