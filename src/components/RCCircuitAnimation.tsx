"use client"
import { useMemo, useState } from 'react'

type Mode = 'charge' | 'discharge'

type Props = {
  defaultMode?: Mode
  defaultResistance?: number // ohms
  defaultCapacitance?: number // farads
  sourceVoltage?: number // volts
}

const formatNumber = (value: number, unit: string) => {
  if (value >= 1) return `${value.toFixed(2)} ${unit}`
  if (value >= 1e-3) return `${(value * 1e3).toFixed(2)} m${unit}`
  if (value >= 1e-6) return `${(value * 1e6).toFixed(2)} µ${unit}`
  return `${(value * 1e9).toFixed(2)} n${unit}`
}

const buildPoints = (mode: Mode, r: number, c: number, vs: number) => {
  const tau = r * c
  const steps = 200
  const points: { t: number; v: number }[] = []
  for (let i = 0; i <= steps; i++) {
    const t = (5 * tau * i) / steps
    let v = 0
    if (mode === 'charge') {
      v = vs * (1 - Math.exp(-t / tau))
    } else {
      v = vs * Math.exp(-t / tau)
    }
    points.push({ t, v })
  }
  return { points, tau }
}

export function RCCircuitAnimation({
  defaultMode = 'charge',
  defaultResistance = 10_000,
  defaultCapacitance = 10e-6,
  sourceVoltage = 5,
}: Props) {
  const [mode, setMode] = useState<Mode>(defaultMode)
  const [resistance, setResistance] = useState(defaultResistance)
  const [capacitance, setCapacitance] = useState(defaultCapacitance)
  const [timeFactor, setTimeFactor] = useState(1) // between 0 and 5 tau

  const { points, tau } = useMemo(() => buildPoints(mode, resistance, capacitance, sourceVoltage), [mode, resistance, capacitance, sourceVoltage])

  const currentVoltage = useMemo(() => {
    const t = timeFactor * tau
    return mode === 'charge'
      ? sourceVoltage * (1 - Math.exp(-t / tau || 0))
      : sourceVoltage * Math.exp(-t / tau || 0)
  }, [mode, sourceVoltage, timeFactor, tau])

  const currentCurrent = useMemo(() => {
    const t = timeFactor * tau
    const exponent = Math.exp(-t / tau || 0)
    const i = mode === 'charge'
      ? (sourceVoltage / resistance) * exponent
      : -(sourceVoltage / resistance) * exponent
    return i
  }, [mode, sourceVoltage, resistance, timeFactor, tau])

  const svgPath = useMemo(() => {
    if (points.length === 0) return ''
    const maxT = points[points.length - 1]!.t || 1
    return points
      .map(({ t, v }, idx) => {
        const x = (t / maxT) * 100
        const y = 100 - (v / sourceVoltage) * 100
        return `${idx === 0 ? 'M' : 'L'} ${x.toFixed(2)} ${y.toFixed(2)}`
      })
      .join(' ')
  }, [points, sourceVoltage])

  return (
    <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-sm">
      <div className="grid gap-4 md:grid-cols-2 p-4">
        <div className="space-y-4">
          <div className="flex gap-2">
            <button
              type="button"
              onClick={() => setMode('charge')}
              className={`px-3 py-1.5 text-sm rounded-md transition-colors ${mode === 'charge' ? 'bg-emerald-600 text-white' : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200'}`}
            >
              Charge
            </button>
            <button
              type="button"
              onClick={() => setMode('discharge')}
              className={`px-3 py-1.5 text-sm rounded-md transition-colors ${mode === 'discharge' ? 'bg-emerald-600 text-white' : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200'}`}
            >
              Décharge
            </button>
          </div>

          <div className="space-y-2">
            <label className="flex justify-between text-xs text-slate-500">
              <span>Résistance</span>
              <span>{formatNumber(resistance, 'Ω')}</span>
            </label>
            <input
              type="range"
              min={1_000}
              max={100_000}
              step={1_000}
              value={resistance}
              onChange={(event) => setResistance(Number(event.target.value))}
              className="w-full"
            />
          </div>

          <div className="space-y-2">
            <label className="flex justify-between text-xs text-slate-500">
              <span>Capacité</span>
              <span>{formatNumber(capacitance, 'F')}</span>
            </label>
            <input
              type="range"
              min={1e-6}
              max={100e-6}
              step={1e-6}
              value={capacitance}
              onChange={(event) => setCapacitance(Number(event.target.value))}
              className="w-full"
            />
          </div>

          <div className="space-y-2">
            <label className="flex justify-between text-xs text-slate-500">
              <span>Instant observé (×τ)</span>
              <span>{timeFactor.toFixed(2)}</span>
            </label>
            <input
              type="range"
              min={0}
              max={5}
              step={0.05}
              value={timeFactor}
              onChange={(event) => setTimeFactor(Number(event.target.value))}
              className="w-full"
            />
          </div>

          <div className="rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50/70 dark:bg-slate-800/40 p-3 text-sm space-y-1">
            <div className="flex justify-between"><span>τ</span><span>{formatNumber(tau, 's')}</span></div>
            <div className="flex justify-between"><span>u_C(t)</span><span>{currentVoltage.toFixed(3)} V</span></div>
            <div className="flex justify-between"><span>i(t)</span><span>{currentCurrent.toFixed(4)} A</span></div>
          </div>
        </div>

        <div className="relative">
          <svg viewBox="0 0 100 100" className="w-full h-64 bg-slate-50 dark:bg-slate-900/40 rounded-lg">
            <defs>
              <linearGradient id="rc-gradient" x1="0" x2="0" y1="0" y2="1">
                <stop offset="0%" stopColor="#34d399" stopOpacity="0.8" />
                <stop offset="100%" stopColor="#10b981" stopOpacity="0.1" />
              </linearGradient>
            </defs>
            <rect x={0} y={0} width={100} height={100} fill="url(#rc-gradient)" opacity={0.15} />
            <line x1={0} y1={100} x2={100} y2={100} stroke="currentColor" strokeWidth={0.4} className="text-slate-300" />
            <line x1={0} y1={0} x2={0} y2={100} stroke="currentColor" strokeWidth={0.4} className="text-slate-300" />
            <path d={svgPath} fill="none" strokeWidth={2.5} className="text-emerald-500" stroke="currentColor" />
            <text x={94} y={8} textAnchor="end" className="text-[3px] fill-slate-500">u_C(t)</text>
            <text x={5} y={95} className="text-[3px] fill-slate-500">0</text>
            <text x={90} y={95} className="text-[3px] fill-slate-500">5τ</text>
          </svg>
        </div>
      </div>

      <div className="border-t border-slate-200 dark:border-slate-800 bg-slate-50/80 dark:bg-slate-900/60 px-4 py-3 text-xs text-slate-600 dark:text-slate-300 flex flex-wrap gap-4">
        <span>R = {formatNumber(resistance, 'Ω')}</span>
        <span>C = {formatNumber(capacitance, 'F')}</span>
        <span>τ = {(tau * 1000).toFixed(2)} ms</span>
        <span>Mode = {mode === 'charge' ? 'charge' : 'décharge'}</span>
      </div>
    </div>
  )
}
