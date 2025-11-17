"use client"

import { useEffect, useMemo, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'

type PipelineMetric = {
  label: string
  value: string
  hint: string
}

type PipelineStage = {
  id: string
  title: string
  subtitle: string
  metrics: PipelineMetric[]
  duration: number
  accent: string
}

type Scenario = {
  id: string
  name: string
  description: string
  gradient: string
  baseFrequency: number
  modulation: number
  noise: number
  sampleRate: number
  bits: number
  variant: number
  pipeline: PipelineStage[]
}

type WavePoint = {
  x: number
  y: number
}

type SamplePoint = {
  time: number
  value: number
}

const scenarios: Scenario[] = [
  {
    id: 'photodiode',
    name: 'Chaîne photodiode',
    description:
      'Une photodiode suivie d’un transimpédance puis d’un filtrage analogique avant numérisation 12 bits.',
    gradient: 'from-amber-400 via-rose-500 to-indigo-600',
    baseFrequency: 1,
    modulation: 0.35,
    noise: 0.4,
    sampleRate: 120,
    bits: 12,
    variant: 0.45,
    pipeline: [
      {
        id: 'sensor',
        title: 'Photodiode',
        subtitle: 'Courant faible + bruit shot',
        duration: 2600,
        accent: 'text-amber-500',
        metrics: [
          { label: 'Flux', value: '0 → 50 klx', hint: 'Lux mesurés sur la lentille' },
          { label: 'Courant', value: '0 → 45 µA', hint: 'Courant photo-généré proportionnel au flux' },
          { label: 'Bruit', value: '2 nA/√Hz', hint: 'Dépend de la surface active' },
        ],
      },
      {
        id: 'analog',
        title: 'Transimpédance',
        subtitle: 'Gain programmable + filtrage',
        duration: 2400,
        accent: 'text-emerald-500',
        metrics: [
          { label: 'Gain', value: '330 kΩ', hint: 'Réseau commutable par MOSFET' },
          { label: 'Bande', value: '0 – 1,2 kHz', hint: 'Condensateur de compensation' },
          { label: 'Offset', value: '80 mV', hint: 'Zéro corrigé en numérique' },
        ],
      },
      {
        id: 'adc',
        title: 'Conversion',
        subtitle: 'ADC SAR 12 bits',
        duration: 2200,
        accent: 'text-indigo-500',
        metrics: [
          { label: 'f_s', value: '120 Hz', hint: 'Synchronisée sur le balayage optique' },
          { label: 'ENOB', value: '11,2 bits', hint: 'Après filtrage numérique médian' },
          { label: 'Latence', value: '5,8 ms', hint: 'Incluant DMA + traitement' },
        ],
      },
      {
        id: 'dashboard',
        title: 'Supervision',
        subtitle: 'Lux + calibration',
        duration: 2000,
        accent: 'text-fuchsia-500',
        metrics: [
          { label: 'Trame', value: 'UART 115 kb/s', hint: 'Packet: lux, gain, T°C' },
          { label: 'Linéarité', value: '±0,6 %', hint: 'Après correction EEPROM' },
          { label: 'Temps réel', value: '150 ms', hint: 'Affichage rafraîchi ~7 Hz' },
        ],
      },
    ],
  },
  {
    id: 'motor',
    name: 'Asservissement moteur',
    description:
      'Capteur Hall, trigger de Schmitt et boucle PID qui module un pont en H haute fréquence.',
    gradient: 'from-sky-400 via-emerald-500 to-amber-500',
    baseFrequency: 0.8,
    modulation: 0.55,
    noise: 0.25,
    sampleRate: 500,
    bits: 10,
    variant: 1.1,
    pipeline: [
      {
        id: 'hall',
        title: 'Capteur Hall',
        subtitle: 'Impulsions + jitter',
        duration: 2200,
        accent: 'text-sky-500',
        metrics: [
          { label: 'Amplitude', value: '120 mVpp', hint: 'Avant amplification' },
          { label: 'Jitter', value: '±18 µs', hint: 'Selon vitesse rotor' },
          { label: 'Temp.', value: '85 °C max', hint: 'Boîtier moulé' },
        ],
      },
      {
        id: 'schmitt',
        title: 'Conditionneur',
        subtitle: 'Trigger Schmitt + filtrage',
        duration: 2400,
        accent: 'text-emerald-500',
        metrics: [
          { label: 'Hystérésis', value: '0,8 V', hint: 'Rejette bruit alimentation' },
          { label: 'Filtre', value: 'RC 3 kHz', hint: 'Atténue dents de commutation' },
          { label: 'Protection', value: 'TVS 24 V', hint: 'ESD + surtensions' },
        ],
      },
      {
        id: 'pid',
        title: 'MCU + PID',
        subtitle: 'Boucle 1 kHz',
        duration: 2300,
        accent: 'text-amber-500',
        metrics: [
          { label: 'Timer', value: 'Capture 48 MHz', hint: 'Résolution 20,8 ns' },
          { label: 'PWM', value: '20 kHz', hint: 'Pont H MOSFET N' },
          { label: 'I_sat', value: '18 A', hint: 'Limitation logicielle + shunt' },
        ],
      },
      {
        id: 'telemetry',
        title: 'Télémétrie',
        subtitle: 'Courant + vitesse',
        duration: 2100,
        accent: 'text-rose-500',
        metrics: [
          { label: 'Bus', value: 'CAN 500 kb/s', hint: 'Broadcast cycle 10 ms' },
          { label: 'Filtres', value: 'Moy. exp 16', hint: 'Lisse la vitesse calculée' },
          { label: 'Diag', value: 'MOSFET T°, I', hint: 'Remontée anomalies' },
        ],
      },
    ],
  },
  {
    id: 'i2c',
    name: 'Capteur vers bus I²C',
    description:
      'Amplification analogique, conversion delta-sigma puis agrégation sur un bus 3,3 V multicapteurs.',
    gradient: 'from-violet-400 via-fuchsia-500 to-sky-500',
    baseFrequency: 0.6,
    modulation: 0.42,
    noise: 0.3,
    sampleRate: 860,
    bits: 16,
    variant: 1.75,
    pipeline: [
      {
        id: 'frontend',
        title: 'Conditionnement',
        subtitle: 'AOP rail-to-rail',
        duration: 2300,
        accent: 'text-violet-500',
        metrics: [
          { label: 'Gain', value: 'x24', hint: 'Pont Wheatstone instrumentation' },
          { label: 'Bande', value: '600 Hz', hint: 'Filtre anti-repliement' },
          { label: 'Bruit', value: '18 nV/√Hz', hint: 'OPA à faible bruit' },
        ],
      },
      {
        id: 'adc24',
        title: 'ADC ΔΣ',
        subtitle: 'Oversampling 64x',
        duration: 2400,
        accent: 'text-sky-500',
        metrics: [
          { label: 'Rés.', value: '16 bits', hint: 'Mode rapide' },
          { label: 'f_s', value: '860 sps', hint: 'Latence 1,2 ms' },
          { label: 'Ref', value: '2,048 V', hint: 'Référence interne dérive 10 ppm' },
        ],
      },
      {
        id: 'mcu',
        title: 'MCU',
        subtitle: 'Fusion + calibration',
        duration: 2200,
        accent: 'text-emerald-500',
        metrics: [
          { label: 'DSP', value: 'Filtre FIR 32', hint: 'Fenêtre Blackman' },
          { label: 'Offset', value: 'Auto-zero', hint: 'Compense dérive capteur' },
          { label: 'Checksum', value: 'CRC-8', hint: 'Trames sécurisées' },
        ],
      },
      {
        id: 'bus',
        title: 'Bus I²C',
        subtitle: 'Multipoint 400 kHz',
        duration: 2100,
        accent: 'text-indigo-500',
        metrics: [
          { label: 'Pull-up', value: '4,7 kΩ', hint: 'Temps montée 450 ns' },
          { label: 'Segments', value: '6 noeuds', hint: 'Mux analogique + isolateur' },
          { label: 'Diag', value: 'Watchdog', hint: 'Reset bus si blocage' },
        ],
      },
    ],
  },
]

const POINTS = 180

const createWaveform = (scenario: Scenario): WavePoint[] => {
  const data: WavePoint[] = []
  for (let i = 0; i <= POINTS; i++) {
    const t = i / POINTS
    const carrier = Math.sin(2 * Math.PI * scenario.baseFrequency * t)
    const envelope = 0.65 + 0.35 * Math.sin(2 * Math.PI * scenario.modulation * t + scenario.variant)
    const harmonic = 0.25 * Math.sin(2 * Math.PI * (scenario.baseFrequency * 2.8) * t + scenario.variant * 1.3)
    const ripple = 0.12 * Math.sin(2 * Math.PI * (scenario.baseFrequency * 6.2) * t + scenario.variant * 2.6)
    const noise = scenario.noise * Math.sin(2 * Math.PI * (scenario.baseFrequency * 12.4) * t + scenario.variant * 4.1)
    const value = (carrier * envelope + harmonic + ripple + noise * (0.6 + 0.4 * Math.cos(2 * Math.PI * t))) / 1.9
    data.push({ x: t, y: value })
  }
  return data
}

const lowPass = (data: WavePoint[], factor: number): WavePoint[] => {
  const filtered: WavePoint[] = []
  let previous = data[0]?.y ?? 0
  for (const point of data) {
    const y = previous + factor * (point.y - previous)
    filtered.push({ x: point.x, y })
    previous = y
  }
  return filtered
}

const createSamples = (data: WavePoint[], sampleRate: number, bits: number): SamplePoint[] => {
  const samples: SamplePoint[] = []
  const spacing = Math.max(1, Math.round(POINTS / Math.min(24, sampleRate / 20)))
  for (let i = 0; i < data.length; i += spacing) {
    const point = data[i]
    const normalized = (point.y + 1) / 2
    const levels = 2 ** bits
    const quantized = Math.round(normalized * (levels - 1)) / (levels - 1)
    samples.push({ time: point.x, value: quantized })
  }
  return samples
}

const buildPath = (points: WavePoint[]): string => {
  if (!points.length) return ''
  const commands = points.map((point, index) => {
    const x = (point.x * 100).toFixed(2)
    const y = (25 - point.y * 20).toFixed(2)
    return `${index === 0 ? 'M' : 'L'}${x},${y}`
  })
  return commands.join(' ')
}

const buildSamplePath = (samples: SamplePoint[]): string => {
  if (!samples.length) return ''
  const height = 50
  let d = ''
  samples.forEach((sample, index) => {
    const x = (sample.time * 100).toFixed(2)
    const y = (height - sample.value * 40 - 5).toFixed(2)
    if (index === 0) {
      d += `M${x},${y}`
    } else {
      const prevX = (samples[index - 1].time * 100).toFixed(2)
      d += `H${x} V${y}`
      if (prevX === x) {
        d += `L${x},${y}`
      }
    }
  })
  return d
}

export function SensorSignalFlowAnimation() {
  const [scenarioId, setScenarioId] = useState<Scenario['id']>('photodiode')
  const [activeStage, setActiveStage] = useState(0)

  const scenario = useMemo(() => scenarios.find((s) => s.id === scenarioId) ?? scenarios[0], [scenarioId])

  const analogData = useMemo(() => createWaveform(scenario), [scenario])
  const conditioned = useMemo(() => lowPass(analogData, 0.18), [analogData])
  const samples = useMemo(() => createSamples(conditioned, scenario.sampleRate, scenario.bits), [conditioned, scenario])
  const analogPath = useMemo(() => buildPath(analogData), [analogData])
  const conditionedPath = useMemo(() => buildPath(conditioned), [conditioned])
  const samplePath = useMemo(() => buildSamplePath(samples), [samples])

  useEffect(() => {
    if (!scenario.pipeline.length) return

    setActiveStage(0)
    let cancelled = false
    let timer: ReturnType<typeof setTimeout> | null = null

    const tick = (index: number) => {
      if (cancelled) return
      const next = (index + 1) % scenario.pipeline.length
      setActiveStage(next)
      timer = setTimeout(() => tick(next), scenario.pipeline[next].duration)
    }

    timer = setTimeout(() => tick(0), scenario.pipeline[0].duration)

    return () => {
      cancelled = true
      if (timer) clearTimeout(timer)
    }
  }, [scenario])

  return (
    <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950 shadow-xl overflow-hidden">
      <div className={`px-4 py-3 bg-gradient-to-r ${scenario.gradient} text-white`}> 
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-2">
          <div>
            <p className="text-xs uppercase tracking-wide/relaxed opacity-80">Chaînes analogique → numérique</p>
            <h3 className="text-lg font-semibold">{scenario.name}</h3>
            <p className="text-sm text-white/90 max-w-3xl">{scenario.description}</p>
          </div>
          <div className="flex gap-2">
            {scenarios.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => setScenarioId(item.id)}
                className={`rounded-full border px-3 py-1 text-xs font-semibold transition-colors backdrop-blur-sm ${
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

      <div className="grid gap-6 p-6 lg:grid-cols-[1.1fr_0.9fr]">
        <div className="space-y-4">
          <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-900/60 p-4">
            <h4 className="text-sm font-semibold text-slate-700 dark:text-slate-200 mb-3">Flux de données</h4>
            <div className="space-y-4">
              <div className="relative h-40">
                <svg viewBox="0 0 100 50" className="absolute inset-0 h-full w-full text-amber-500/90 dark:text-amber-300/90">
                  <motion.path
                    d={analogPath}
                    fill="none"
                    stroke="currentColor"
                    strokeWidth={1.8}
                    initial={{ pathLength: 0 }}
                    animate={{ pathLength: 1 }}
                    transition={{ duration: 1.6, ease: 'easeInOut' }}
                  />
                </svg>
                <div className="absolute top-1 left-2 text-xs font-semibold text-amber-600 dark:text-amber-300">Signal capteur</div>
              </div>
              <div className="relative h-40">
                <svg viewBox="0 0 100 50" className="absolute inset-0 h-full w-full text-emerald-500/90">
                  <motion.path
                    d={conditionedPath}
                    fill="none"
                    stroke="currentColor"
                    strokeWidth={1.9}
                    strokeLinecap="round"
                    initial={{ pathLength: 0 }}
                    animate={{ pathLength: 1 }}
                    transition={{ duration: 1.6, ease: 'easeInOut', delay: 0.2 }}
                  />
                </svg>
                <div className="absolute top-1 left-2 text-xs font-semibold text-emerald-600 dark:text-emerald-300">Signal conditionné</div>
              </div>
              <div className="relative h-40">
                <svg viewBox="0 0 100 50" className="absolute inset-0 h-full w-full text-indigo-500">
                  <motion.path
                    d={samplePath}
                    fill="none"
                    stroke="currentColor"
                    strokeWidth={1.8}
                    strokeLinecap="round"
                    initial={{ pathLength: 0 }}
                    animate={{ pathLength: 1 }}
                    transition={{ duration: 1.4, ease: 'easeInOut', delay: 0.35 }}
                  />
                  {samples.map((sample) => {
                    const cx = sample.time * 100
                    const cy = 50 - sample.value * 40 - 5
                    return (
                      <motion.circle
                        key={`${sample.time}-${sample.value}`}
                        cx={cx}
                        cy={cy}
                        r={1.8}
                        fill="currentColor"
                        initial={{ scale: 0 }}
                        animate={{ scale: 1 }}
                        transition={{ delay: 0.4, type: 'spring', stiffness: 220, damping: 20 }}
                      />
                    )
                  })}
                </svg>
                <div className="absolute top-1 left-2 text-xs font-semibold text-indigo-600 dark:text-indigo-300">Échantillons numériques</div>
              </div>
            </div>
          </div>

          <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4">
            <h4 className="text-sm font-semibold text-slate-700 dark:text-slate-200 mb-3">Pipeline temps réel</h4>
            <div className="grid gap-3 md:grid-cols-2">
              {scenario.pipeline.map((stage, index) => {
                const isActive = index === activeStage
                return (
                  <motion.div
                    key={stage.id}
                    layout
                    initial={{ opacity: 0, y: 12 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.3, delay: index * 0.05 }}
                    className={`rounded-lg border p-3 text-sm transition-all ${
                      isActive
                        ? 'border-transparent bg-gradient-to-br from-slate-900 via-slate-800 to-slate-700 text-white shadow-lg shadow-slate-900/40'
                        : 'border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900/60 text-slate-700 dark:text-slate-200'
                    }`}
                  >
                    <div className="flex items-center justify-between text-xs font-semibold uppercase tracking-wide">
                      <span>{stage.title}</span>
                      <span className={`${stage.accent} text-[10px]`}>{stage.subtitle}</span>
                    </div>
                    <AnimatePresence mode="wait">
                      {isActive ? (
                        <motion.ul
                          key={`${stage.id}-active`}
                          initial={{ opacity: 0, y: 8 }}
                          animate={{ opacity: 1, y: 0 }}
                          exit={{ opacity: 0, y: -8 }}
                          className="mt-2 space-y-1.5"
                        >
                          {stage.metrics.map((metric) => (
                            <li key={metric.label} className="flex items-baseline justify-between gap-3">
                              <span className="text-[11px] uppercase tracking-wide text-white/70 md:text-[11px]">
                                {metric.label}
                              </span>
                              <span className="text-sm font-semibold">{metric.value}</span>
                            </li>
                          ))}
                        </motion.ul>
                      ) : (
                        <motion.p
                          key={`${stage.id}-hint`}
                          initial={{ opacity: 0 }}
                          animate={{ opacity: 1 }}
                          exit={{ opacity: 0 }}
                          className="mt-2 text-xs leading-snug text-slate-600 dark:text-slate-300"
                        >
                          {stage.metrics[0]?.hint}
                        </motion.p>
                      )}
                    </AnimatePresence>
                  </motion.div>
                )
              })}
            </div>
          </div>
        </div>

        <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-900/90 text-white p-5 space-y-4">
          <div>
            <p className="text-xs uppercase tracking-widest text-white/60">Synthèse numérique</p>
            <h4 className="text-lg font-semibold">{scenario.sampleRate} échantillons/s · {scenario.bits} bits</h4>
            <p className="text-sm text-white/80">
              Le profil temporel et fréquentiel évolue au fil des étapes : on réduit le bruit et l’on ajuste la dynamique avant
              de numériser puis d’expédier les données sur le bus ou la supervision.
            </p>
          </div>

          <div className="grid gap-2 text-sm">
            <div className="flex items-center justify-between">
              <span className="text-white/60">Quantification</span>
              <span className="font-semibold">{(2 ** scenario.bits).toLocaleString('fr-FR')} niveaux</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-white/60">Fenêtre temporelle</span>
              <span className="font-semibold">{samples.length} points affichés</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-white/60">Atténuation du bruit</span>
              <span className="font-semibold">-{Math.round((scenario.noise / 0.4) * 18 + 6)} dB</span>
            </div>
          </div>

          <div className="space-y-2">
            <p className="text-xs uppercase tracking-widest text-white/50">Étapes séquencées</p>
            <div className="flex items-center gap-2">
              {scenario.pipeline.map((stage, index) => (
                <div key={stage.id} className="flex-1">
                  <div className="relative h-2 rounded-full bg-white/10">
                    <motion.span
                      layoutId="progress-bar"
                      className="absolute inset-y-0 rounded-full bg-gradient-to-r from-white via-white to-transparent"
                      animate={{ width: index === activeStage ? '100%' : '0%' }}
                      transition={{ duration: 0.5, ease: 'easeInOut' }}
                    />
                  </div>
                  <p className="mt-1 text-[10px] font-semibold uppercase text-white/60 text-center">
                    {stage.title}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
