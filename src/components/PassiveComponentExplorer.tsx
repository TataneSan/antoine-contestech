"use client"

import { useMemo, useState } from 'react'
import { motion } from 'framer-motion'

type Mode = 'rc' | 'rl'

const formatValue = (value: number, unit: string): string => {
  const abs = Math.abs(value)
  if (abs >= 1_000_000) return `${(value / 1_000_000).toFixed(2)} M${unit}`
  if (abs >= 1_000) return `${(value / 1_000).toFixed(2)} k${unit}`
  if (abs >= 1) return `${value.toFixed(2)} ${unit}`
  if (abs >= 1e-3) return `${(value * 1e3).toFixed(2)} m${unit}`
  if (abs >= 1e-6) return `${(value * 1e6).toFixed(2)} µ${unit}`
  if (abs >= 1e-9) return `${(value * 1e9).toFixed(2)} n${unit}`
  return `${value.toFixed(2)} ${unit}`
}

const createStepResponse = (tau: number, mode: Mode): { t: number; y: number }[] => {
  const maxTime = tau * 5 || 1
  return Array.from({ length: 160 }, (_, index) => {
    const t = (index / 159) * maxTime
    const normalizedTau = tau || 1
    const y = mode === 'rc' ? 1 - Math.exp(-t / normalizedTau) : Math.exp(-t / normalizedTau)
    return { t, y }
  })
}

const createFrequencyResponse = (mode: Mode): { ratio: number; magnitude: number }[] => {
  const logMin = -2
  const logMax = 2
  return Array.from({ length: 160 }, (_, index) => {
    const ratio = Math.pow(10, logMin + ((logMax - logMin) * index) / 159)
    let magnitude = 1
    if (mode === 'rc') {
      magnitude = 1 / Math.sqrt(1 + (ratio * ratio))
    } else {
      magnitude = ratio / Math.sqrt(1 + ratio * ratio)
    }
    return { ratio, magnitude }
  })
}

const mapTimePoint = (t: number, y: number, maxTime: number): { x: number; y: number } => {
  const x = (t / maxTime) * 100
  const mappedY = 45 - y * 35
  return { x, y: mappedY }
}

const mapFrequencyPoint = (ratio: number, magnitude: number): { x: number; y: number } => {
  const logMin = -2
  const logMax = 2
  const logValue = Math.log10(ratio)
  const x = ((logValue - logMin) / (logMax - logMin)) * 100
  const db = 20 * Math.log10(magnitude || 1e-6)
  const clamped = Math.max(-60, Math.min(5, db))
  const normalized = (clamped + 60) / 65
  const y = 45 - normalized * 35
  return { x, y }
}

export function PassiveComponentExplorer() {
  const [mode, setMode] = useState<Mode>('rc')
  const [resistance, setResistance] = useState(10_000)
  const [capacitance, setCapacitance] = useState(1e-6)
  const [inductance, setInductance] = useState(10e-3)

  const tau = useMemo(() => (mode === 'rc' ? resistance * capacitance : inductance / resistance), [
    mode,
    resistance,
    capacitance,
    inductance,
  ])
  const cutoff = useMemo(() => (tau > 0 ? 1 / (2 * Math.PI * tau) : 0), [tau])
  const timeData = useMemo(() => createStepResponse(tau, mode), [tau, mode])
  const freqData = useMemo(() => createFrequencyResponse(mode), [mode])

  const tauPoint = useMemo(() => {
    const maxTime = (tau || 1) * 5
    const valueAtTau = mode === 'rc' ? 1 - Math.exp(-1) : Math.exp(-1)
    const point = mapTimePoint(tau, valueAtTau, maxTime)
    return point
  }, [tau, mode])

  const cutoffPoint = useMemo(() => mapFrequencyPoint(1, mode === 'rc' ? 1 / Math.sqrt(2) : 0.707), [mode])

  const maxTime = (tau || 1) * 5

  return (
    <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950 shadow-xl overflow-hidden">
      <div className="px-4 py-3 bg-gradient-to-r from-slate-900 via-slate-800 to-slate-700 text-white">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <p className="text-xs uppercase tracking-widest text-white/60">Explorer R, L, C</p>
            <h3 className="text-lg font-semibold">Réponse dynamique des composants passifs</h3>
            <p className="text-xs text-white/70">
              RC : sortie sur le condensateur (passe-bas). RL : tension sur l’inductance (passe-haut, fronts mis en avant).
            </p>
          </div>
          <div className="flex gap-2">
            <button
              type="button"
              onClick={() => {
                if (mode !== 'rc') {
                  setMode('rc')
                  setResistance((prev) => Math.min(Math.max(prev, 1_000), 100_000))
                }
              }}
              className={`rounded-full px-3 py-1 text-xs font-semibold transition-colors ${
                mode === 'rc' ? 'bg-white text-slate-900' : 'bg-white/10 text-white/80 hover:bg-white/20'
              }`}
            >
              Circuit RC
            </button>
            <button
              type="button"
              onClick={() => {
                if (mode !== 'rl') {
                  setMode('rl')
                  setResistance((prev) => Math.min(Math.max(prev, 5), 120))
                }
              }}
              className={`rounded-full px-3 py-1 text-xs font-semibold transition-colors ${
                mode === 'rl' ? 'bg-white text-slate-900' : 'bg-white/10 text-white/80 hover:bg-white/20'
              }`}
            >
              Circuit RL
            </button>
          </div>
        </div>
      </div>

      <div className="grid gap-6 p-6 lg:grid-cols-[0.85fr_1.15fr]">
        <div className="space-y-4">
          <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/80 dark:bg-slate-900/60 p-4">
            <h4 className="text-sm font-semibold text-slate-700 dark:text-slate-200 mb-3">Paramètres</h4>
            <div className="space-y-4">
              <div>
                <label className="text-xs font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">
                  Résistance ({mode === 'rc' ? 'ohms' : 'ohms'})
                </label>
                <input
                  type="range"
                  min={mode === 'rc' ? 1_000 : 5}
                  max={mode === 'rc' ? 100_000 : 120}
                  step={mode === 'rc' ? 100 : 1}
                  value={resistance}
                  onChange={(event) => setResistance(Number(event.target.value))}
                  className="mt-1 w-full"
                />
                <p className="text-xs text-slate-600 dark:text-slate-300 mt-1">{formatValue(resistance, 'Ω')}</p>
              </div>

              {mode === 'rc' ? (
                <div>
                  <label className="text-xs font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">
                    Capacité
                  </label>
                  <input
                    type="range"
                    min={100e-9}
                    max={10e-6}
                    step={50e-9}
                    value={capacitance}
                    onChange={(event) => setCapacitance(Number(event.target.value))}
                    className="mt-1 w-full"
                  />
                  <p className="text-xs text-slate-600 dark:text-slate-300 mt-1">{formatValue(capacitance, 'F')}</p>
                </div>
              ) : (
                <div>
                  <label className="text-xs font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">
                    Inductance
                  </label>
                  <input
                    type="range"
                    min={0.2e-3}
                    max={80e-3}
                    step={0.1e-3}
                    value={inductance}
                    onChange={(event) => setInductance(Number(event.target.value))}
                    className="mt-1 w-full"
                  />
                  <p className="text-xs text-slate-600 dark:text-slate-300 mt-1">{formatValue(inductance, 'H')}</p>
                </div>
              )}
            </div>
          </div>

          <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4">
            <h4 className="text-sm font-semibold text-slate-700 dark:text-slate-200 mb-3">Grandeurs calculées</h4>
            <div className="space-y-2 text-sm">
              <div className="flex items-center justify-between">
                <span className="text-slate-500 dark:text-slate-400">Constante de temps τ</span>
                <span className="font-semibold text-slate-800 dark:text-slate-100">{formatValue(tau, 's')}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-slate-500 dark:text-slate-400">Fréquence de coupure</span>
                <span className="font-semibold text-slate-800 dark:text-slate-100">{formatValue(cutoff, 'Hz')}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-slate-500 dark:text-slate-400">Gain à {mode === 'rc' ? '0 Hz' : '∞'}</span>
                <span className="font-semibold text-slate-800 dark:text-slate-100">
                  {mode === 'rc' ? '0 dB' : '0 dB'}
                </span>
              </div>
              <p className="text-xs leading-snug text-slate-500 dark:text-slate-300">
                Ajustez R, C ou L pour voir comment la constante de temps et la fréquence de coupure façonnent la réponse dans le
                temps et en fréquence. L’indicateur animé met en évidence la montée à 63 % (RC) ou la décroissance à 37 % (RL) à
                1 τ, ainsi que la coupure à –3 dB.
              </p>
            </div>
          </div>
        </div>

        <div className="space-y-5">
          <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-900/95 text-white p-4">
            <div className="flex items-center justify-between">
              <h4 className="text-sm font-semibold">Réponse indicielle</h4>
              <span className="text-xs text-white/70">Normée · 0 → 5 τ</span>
            </div>
            <div className="relative mt-3 h-56">
              <svg viewBox="0 0 100 50" className="absolute inset-0 h-full w-full">
                <line x1={0} y1={45} x2={100} y2={45} stroke="rgba(255,255,255,0.2)" strokeWidth={0.5} />
                <line x1={0} y1={10} x2={100} y2={10} stroke="rgba(255,255,255,0.2)" strokeWidth={0.5} />
                {timeData.map((point, index) => {
                  const mapped = mapTimePoint(point.t, point.y, maxTime)
                  const next = timeData[index + 1]
                  if (!next) return null
                  const mappedNext = mapTimePoint(next.t, next.y, maxTime)
                  return (
                    <motion.line
                      key={index}
                      x1={mapped.x}
                      y1={mapped.y}
                      x2={mappedNext.x}
                      y2={mappedNext.y}
                      stroke="url(#timeGradient)"
                      strokeWidth={1.6}
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      transition={{ delay: index * 0.004 }}
                    />
                  )
                })}
                <defs>
                  <linearGradient id="timeGradient" x1="0%" y1="0%" x2="100%" y2="0%">
                    <stop offset="0%" stopColor="#34d399" />
                    <stop offset="60%" stopColor="#a855f7" />
                    <stop offset="100%" stopColor="#f97316" />
                  </linearGradient>
                </defs>
                <motion.circle
                  cx={tauPoint.x}
                  cy={tauPoint.y}
                  r={2.8}
                  fill="#f97316"
                  initial={{ scale: 0 }}
                  animate={{ scale: 1, opacity: [0.2, 1, 0.2] }}
                  transition={{ repeat: Infinity, duration: 3, ease: 'easeInOut' }}
                />
                <text x={tauPoint.x + 1.5} y={tauPoint.y - 2} className="text-[7px] fill-white/80">
                  τ = {formatValue(tau, 's')}
                </text>
              </svg>
            </div>
          </div>

          <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900 p-4">
            <div className="flex items-center justify-between">
              <h4 className="text-sm font-semibold text-slate-700 dark:text-slate-100">Réponse fréquentielle</h4>
              <span className="text-xs text-slate-500 dark:text-slate-400">Gain (dB) · Rapport f/f_c</span>
            </div>
            <div className="relative mt-3 h-56">
              <svg viewBox="0 0 100 50" className="absolute inset-0 h-full w-full">
                <line x1={0} y1={25} x2={100} y2={25} stroke="rgba(15,23,42,0.15)" strokeWidth={0.5} />
                <line x1={0} y1={40} x2={100} y2={40} stroke="rgba(15,23,42,0.12)" strokeWidth={0.5} />
                <line x1={0} y1={10} x2={100} y2={10} stroke="rgba(15,23,42,0.12)" strokeWidth={0.5} />
                {freqData.map((point, index) => {
                  const mapped = mapFrequencyPoint(point.ratio, point.magnitude)
                  const next = freqData[index + 1]
                  if (!next) return null
                  const mappedNext = mapFrequencyPoint(next.ratio, next.magnitude)
                  return (
                    <motion.line
                      key={index}
                      x1={mapped.x}
                      y1={mapped.y}
                      x2={mappedNext.x}
                      y2={mappedNext.y}
                      stroke="url(#freqGradient)"
                      strokeWidth={1.6}
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      transition={{ delay: index * 0.004 }}
                    />
                  )
                })}
                <defs>
                  <linearGradient id="freqGradient" x1="0%" y1="0%" x2="100%" y2="0%">
                    <stop offset="0%" stopColor="#0ea5e9" />
                    <stop offset="50%" stopColor="#6366f1" />
                    <stop offset="100%" stopColor="#ef4444" />
                  </linearGradient>
                </defs>
                <motion.circle
                  cx={cutoffPoint.x}
                  cy={cutoffPoint.y}
                  r={2.6}
                  fill="#ef4444"
                  initial={{ scale: 0 }}
                  animate={{ scale: 1, opacity: [0.3, 1, 0.3] }}
                  transition={{ repeat: Infinity, duration: 2.8, ease: 'easeInOut' }}
                />
                <text x={cutoffPoint.x + 1.5} y={cutoffPoint.y - 2} className="text-[7px] fill-slate-600 dark:fill-slate-200">
                  -3 dB
                </text>
              </svg>
            </div>
            <p className="mt-3 text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
              La pente asymptotique de ±20 dB/décade apparaît clairement. Sur un RC, l’énergie haute fréquence est coupée alors
              que le RL (tension sur l’inductance) met en avant les fronts rapides et bloque le continu. Les deux graphes sont
              couplés : une constante de temps élevée ralentit la montée initiale et réduit la bande passante.
            </p>
          </div>
        </div>
      </div>
    </div>
  )
}
