"use client"

import { useMemo, useState } from 'react'
import { motion } from 'framer-motion'

const formatVoltage = (value: number) => `${value.toFixed(2)} V`

const formatCurrent = (value: number) => {
  const abs = Math.abs(value)
  if (abs >= 1) return `${value.toFixed(2)} A`
  if (abs >= 1e-3) return `${(value * 1e3).toFixed(2)} mA`
  return `${(value * 1e6).toFixed(2)} µA`
}

const formatResistance = (value: number) => {
  if (value >= 1_000_000) return `${(value / 1_000_000).toFixed(2)} MΩ`
  if (value >= 1_000) return `${(value / 1_000).toFixed(2)} kΩ`
  return `${value.toFixed(0)} Ω`
}

const formatPower = (value: number) => {
  const abs = Math.abs(value)
  if (abs >= 1) return `${value.toFixed(2)} W`
  if (abs >= 1e-3) return `${(value * 1e3).toFixed(2)} mW`
  return `${(value * 1e6).toFixed(2)} µW`
}

type NetworkState = {
  nodeVoltage: number
  currentR1: number
  currentR2: number
  currentR3: number
  residualKCL: number
  residualKVL: number
  powerSource: number
  powerR1: number
  powerR2: number
  powerR3: number
}

const computeNetwork = (vs: number, r1: number, r2: number, r3: number): NetworkState => {
  const parallel = 1 / (1 / r2 + 1 / r3)
  const currentR1 = vs / (r1 + parallel)
  const nodeVoltage = vs - currentR1 * r1
  const currentR2 = nodeVoltage / r2
  const currentR3 = nodeVoltage / r3
  const residualKCL = currentR1 - currentR2 - currentR3
  const residualKVL = vs - currentR1 * r1 - nodeVoltage
  const powerSource = vs * currentR1
  const powerR1 = currentR1 * currentR1 * r1
  const powerR2 = currentR2 * currentR2 * r2
  const powerR3 = currentR3 * currentR3 * r3

  return {
    nodeVoltage,
    currentR1,
    currentR2,
    currentR3,
    residualKCL,
    residualKVL,
    powerSource,
    powerR1,
    powerR2,
    powerR3,
  }
}

export function KirchhoffExplorer() {
  const [source, setSource] = useState(5)
  const [r1, setR1] = useState(2_200)
  const [r2, setR2] = useState(4_700)
  const [r3, setR3] = useState(10_000)

  const state = useMemo(() => computeNetwork(source, r1, r2, r3), [source, r1, r2, r3])

  const branchScale = (current: number) => Math.min(2, Math.max(0.6, Math.abs(current) * 40))
  const kclOk = Math.abs(state.residualKCL) < 1e-9
  const kvlOk = Math.abs(state.residualKVL) < 1e-9

  return (
    <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950 shadow-xl overflow-hidden">
      <div className="px-4 py-3 bg-gradient-to-r from-indigo-600 via-slate-800 to-slate-900 text-white">
        <div className="flex flex-col gap-1">
          <p className="text-xs uppercase tracking-widest text-white/70">Lois de Kirchhoff interactives</p>
          <h3 className="text-lg font-semibold">Analyse d’un diviseur chargé</h3>
          <p className="text-xs text-white/80 max-w-2xl">
            Ajustez la source et les résistances : les courants se recalculent, la tension de nœud se stabilise et les résidus de
            Kirchhoff restent quasi nuls grâce à l’arithmétique flottante.
          </p>
        </div>
      </div>

      <div className="grid gap-6 p-6 lg:grid-cols-[0.9fr_1.1fr]">
        <div className="space-y-4">
          <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/80 dark:bg-slate-900/60 p-4">
            <h4 className="text-sm font-semibold text-slate-700 dark:text-slate-100 mb-3">Paramètres du réseau</h4>
            <div className="space-y-4 text-sm">
              <div>
                <label className="text-xs uppercase tracking-wide text-slate-500 dark:text-slate-400">Source V_s</label>
                <input
                  type="range"
                  min={1}
                  max={15}
                  step={0.1}
                  value={source}
                  onChange={(event) => setSource(Number(event.target.value))}
                  className="mt-1 w-full"
                />
                <p className="text-xs text-slate-600 dark:text-slate-300 mt-1">{formatVoltage(source)}</p>
              </div>

              <div>
                <label className="text-xs uppercase tracking-wide text-slate-500 dark:text-slate-400">R1 (série)</label>
                <input
                  type="range"
                  min={220}
                  max={10_000}
                  step={10}
                  value={r1}
                  onChange={(event) => setR1(Number(event.target.value))}
                  className="mt-1 w-full"
                />
                <p className="text-xs text-slate-600 dark:text-slate-300 mt-1">{formatResistance(r1)}</p>
              </div>

              <div className="grid gap-4 md:grid-cols-2">
                <div>
                  <label className="text-xs uppercase tracking-wide text-slate-500 dark:text-slate-400">R2 (charge 1)</label>
                  <input
                    type="range"
                    min={470}
                    max={22_000}
                    step={10}
                    value={r2}
                    onChange={(event) => setR2(Number(event.target.value))}
                    className="mt-1 w-full"
                  />
                  <p className="text-xs text-slate-600 dark:text-slate-300 mt-1">{formatResistance(r2)}</p>
                </div>
                <div>
                  <label className="text-xs uppercase tracking-wide text-slate-500 dark:text-slate-400">R3 (charge 2)</label>
                  <input
                    type="range"
                    min={1_000}
                    max={47_000}
                    step={50}
                    value={r3}
                    onChange={(event) => setR3(Number(event.target.value))}
                    className="mt-1 w-full"
                  />
                  <p className="text-xs text-slate-600 dark:text-slate-300 mt-1">{formatResistance(r3)}</p>
                </div>
              </div>
            </div>
          </div>

          <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4">
            <h4 className="text-sm font-semibold text-slate-700 dark:text-slate-100 mb-3">Grandeurs clés</h4>
            <dl className="grid grid-cols-2 gap-x-4 gap-y-2 text-sm">
              <div>
                <dt className="text-xs uppercase tracking-wide text-slate-500 dark:text-slate-400">Tension de nœud</dt>
                <dd className="font-semibold text-slate-800 dark:text-slate-100">{formatVoltage(state.nodeVoltage)}</dd>
              </div>
              <div>
                <dt className="text-xs uppercase tracking-wide text-slate-500 dark:text-slate-400">Courant R1</dt>
                <dd className="font-semibold text-slate-800 dark:text-slate-100">{formatCurrent(state.currentR1)}</dd>
              </div>
              <div>
                <dt className="text-xs uppercase tracking-wide text-slate-500 dark:text-slate-400">Courant R2</dt>
                <dd className="font-semibold text-slate-800 dark:text-slate-100">{formatCurrent(state.currentR2)}</dd>
              </div>
              <div>
                <dt className="text-xs uppercase tracking-wide text-slate-500 dark:text-slate-400">Courant R3</dt>
                <dd className="font-semibold text-slate-800 dark:text-slate-100">{formatCurrent(state.currentR3)}</dd>
              </div>
            </dl>
            <div className="mt-4 grid gap-3">
              <div
                className={`rounded-lg border px-3 py-2 text-xs flex items-center justify-between ${
                  kclOk
                    ? 'border-emerald-400/60 bg-emerald-100/40 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-200'
                    : 'border-rose-400/60 bg-rose-100/40 text-rose-700 dark:bg-rose-900/30 dark:text-rose-200'
                }`}
              >
                <span>Loi des nœuds</span>
                <span>{kclOk ? 'Somme ≈ 0' : `${(state.residualKCL * 1e6).toFixed(3)} µA`}</span>
              </div>
              <div
                className={`rounded-lg border px-3 py-2 text-xs flex items-center justify-between ${
                  kvlOk
                    ? 'border-emerald-400/60 bg-emerald-100/40 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-200'
                    : 'border-rose-400/60 bg-rose-100/40 text-rose-700 dark:bg-rose-900/30 dark:text-rose-200'
                }`}
              >
                <span>Loi des mailles</span>
                <span>{kvlOk ? 'Somme ≈ 0' : `${(state.residualKVL * 1e3).toFixed(3)} mV`}</span>
              </div>
            </div>
          </div>
        </div>

        <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-900/95 text-white p-5 space-y-4">
          <div>
            <p className="text-xs uppercase tracking-widest text-white/60">Visualisation du circuit</p>
            <h4 className="text-lg font-semibold">Balance des courants et puissance dissipée</h4>
            <p className="text-sm text-white/70">
              L’épaisseur des flèches reflète le courant. Les animations pulsées rappellent la circulation du courant entrant et
              la répartition entre les deux branches en parallèle.
            </p>
          </div>

          <div className="relative">
            <svg viewBox="0 0 220 160" className="w-full h-56">
              <defs>
                <linearGradient id="currentR1" x1="0%" y1="0%" x2="100%" y2="0%">
                  <stop offset="0%" stopColor="#38bdf8" />
                  <stop offset="100%" stopColor="#34d399" />
                </linearGradient>
                <linearGradient id="currentR2" x1="0%" y1="0%" x2="0%" y2="100%">
                  <stop offset="0%" stopColor="#a855f7" />
                  <stop offset="100%" stopColor="#f97316" />
                </linearGradient>
                <linearGradient id="currentR3" x1="0%" y1="0%" x2="0%" y2="100%">
                  <stop offset="0%" stopColor="#22d3ee" />
                  <stop offset="100%" stopColor="#fb7185" />
                </linearGradient>
              </defs>

              {/* Wires */}
              <line x1={40} y1={30} x2={140} y2={30} stroke="url(#currentR1)" strokeWidth={branchScale(state.currentR1)} />
              <line x1={40} y1={30} x2={40} y2={120} stroke="url(#currentR1)" strokeWidth={branchScale(state.currentR1)} />
              <line x1={40} y1={120} x2={180} y2={120} stroke="#475569" strokeWidth={2} />
              <line x1={140} y1={30} x2={140} y2={120} stroke="url(#currentR2)" strokeWidth={branchScale(state.currentR2)} />
              <line x1={140} y1={30} x2={180} y2={30} stroke="#475569" strokeWidth={2} />
              <line x1={180} y1={30} x2={180} y2={120} stroke="url(#currentR3)" strokeWidth={branchScale(state.currentR3)} />

              {/* Components */}
              <rect x={70} y={22} width={50} height={16} rx={3} className="fill-slate-900 stroke-slate-200" strokeWidth={1.5} />
              <rect x={134} y={40} width={16} height={36} rx={3} className="fill-slate-900 stroke-slate-200" strokeWidth={1.5} />
              <rect x={174} y={40} width={16} height={36} rx={3} className="fill-slate-900 stroke-slate-200" strokeWidth={1.5} />
              <circle cx={140} cy={30} r={5} className="fill-slate-700 stroke-slate-200" strokeWidth={1.5} />

              {/* Labels */}
              <text x={95} y={20} className="fill-white text-[10px]">R1</text>
              <text x={136} y={36} className="fill-white text-[10px]">R2</text>
              <text x={176} y={36} className="fill-white text-[10px]">R3</text>
              <text x={146} y={28} className="fill-emerald-300 text-[8px]">{formatVoltage(state.nodeVoltage)}</text>

              {/* Source symbol */}
              <circle cx={40} cy={75} r={12} className="fill-slate-900 stroke-slate-200" strokeWidth={1.5} />
              <line x1={40} y1={67} x2={40} y2={83} stroke="#e2e8f0" strokeWidth={1.4} />
              <line x1={34} y1={75} x2={46} y2={75} stroke="#e2e8f0" strokeWidth={1.4} />
              <text x={20} y={80} className="fill-white text-[9px]">V_s</text>

              {/* Ground */}
              <line x1={30} y1={120} x2={50} y2={120} stroke="#e2e8f0" strokeWidth={1.4} />
              <line x1={33} y1={124} x2={47} y2={124} stroke="#94a3b8" strokeWidth={1.2} />
              <line x1={36} y1={128} x2={44} y2={128} stroke="#64748b" strokeWidth={1} />

              {/* Animated carriers */}
              <motion.circle
                cx={60}
                cy={30}
                r={3}
                fill="#38bdf8"
                animate={{ cx: [60, 130] }}
                transition={{ repeat: Infinity, repeatType: 'mirror', duration: 2.4, ease: 'easeInOut' }}
              />
              <motion.circle
                cx={140}
                cy={50}
                r={3}
                fill="#a855f7"
                animate={{ cy: [50, 112] }}
                transition={{ repeat: Infinity, repeatType: 'mirror', duration: 2.1, ease: 'easeInOut', delay: 0.2 }}
              />
              <motion.circle
                cx={180}
                cy={50}
                r={3}
                fill="#22d3ee"
                animate={{ cy: [50, 112] }}
                transition={{ repeat: Infinity, repeatType: 'mirror', duration: 2.6, ease: 'easeInOut', delay: 0.4 }}
              />
            </svg>
          </div>

          <div className="grid gap-2 text-sm">
            <div className="flex items-center justify-between">
              <span className="text-white/60">Puissance source</span>
              <span className="font-semibold">{formatPower(state.powerSource)}</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-white/60">Puissance R1</span>
              <span className="font-semibold">{formatPower(state.powerR1)}</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-white/60">Puissance R2</span>
              <span className="font-semibold">{formatPower(state.powerR2)}</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-white/60">Puissance R3</span>
              <span className="font-semibold">{formatPower(state.powerR3)}</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
