"use client"

import { useCallback, useMemo, useState } from 'react'
import { motion } from 'framer-motion'

type Mode = 'bjt' | 'mosfet'

const formatVoltage = (value: number) => `${value.toFixed(2)} V`

const formatCurrent = (value: number) => {
  const abs = Math.abs(value)
  if (abs >= 1) return `${value.toFixed(2)} A`
  if (abs >= 1e-3) return `${(value * 1e3).toFixed(2)} mA`
  return `${(value * 1e6).toFixed(2)} µA`
}

const formatConductance = (value: number) => {
  const abs = Math.abs(value)
  if (abs >= 1) return `${value.toFixed(2)} S`
  if (abs >= 1e-3) return `${(value * 1e3).toFixed(2)} mS`
  return `${(value * 1e6).toFixed(2)} µS`
}

const formatGain = (value: number) => `${value.toFixed(1)} V/V`

const regionStyles: Record<string, string> = {
  Coupure: 'bg-slate-200/60 text-slate-700 dark:bg-slate-800/60 dark:text-slate-200',
  Active: 'bg-emerald-200/60 text-emerald-800 dark:bg-emerald-900/40 dark:text-emerald-200',
  'Saturation active': 'bg-emerald-200/60 text-emerald-800 dark:bg-emerald-900/40 dark:text-emerald-200',
  Saturation: 'bg-amber-200/60 text-amber-800 dark:bg-amber-900/40 dark:text-amber-200',
  'Région ohmique': 'bg-sky-200/60 text-sky-800 dark:bg-sky-900/40 dark:text-sky-200',
}

type BjtState = {
  beta: number
  ib: number
  icIdeal: number
  ic: number
  icSat: number
  vce: number
  gm: number
  av: number
  region: string
  rc: number
}

type MosfetState = {
  vgs: number
  idIdeal: number
  id: number
  vds: number
  gm: number
  av: number
  region: string
  idSatLoad: number
  rd: number
  vth: number
  k: number
}

const computeBjt = (ibMicro: number, rc: number, supply: number): BjtState => {
  const beta = 120
  const ib = Math.max(0, ibMicro) * 1e-6
  const icIdeal = beta * ib
  const icSat = supply / rc
  const ic = Math.min(icIdeal, icSat)
  const vce = supply - ic * rc
  const gm = ic / 0.026
  const av = -gm * rc
  let region = 'Active'
  if (ib <= 1e-9 || ic <= 1e-9) region = 'Coupure'
  else if (icIdeal >= icSat * 0.99) region = 'Saturation'
  return { beta, ib, icIdeal, ic, icSat, vce: Math.max(0, vce), gm, av, region, rc }
}

const computeMosfet = (vgs: number, rd: number, supply: number): MosfetState => {
  const vth = 1.7
  const k = 0.32
  const effectiveRd = Math.max(0.1, rd)
  const idIdeal = vgs > vth ? k * Math.pow(vgs - vth, 2) : 0
  const idSatLoad = supply / effectiveRd
  let id = idIdeal
  let vds = supply - id * effectiveRd
  let region: string
  if (vgs <= vth) {
    id = 0
    vds = supply
    region = 'Coupure'
  } else if (idIdeal < idSatLoad * 0.98) {
    region = 'Saturation active'
  } else {
    id = idSatLoad
    vds = supply - id * effectiveRd
    region = 'Région ohmique'
  }
  const gm = vgs > vth ? 2 * k * (vgs - vth) : 0
  const av = -gm * effectiveRd
  return { vgs, idIdeal, id, vds: Math.max(0, vds), gm, av, region, idSatLoad, rd: effectiveRd, vth, k }
}

export function TransistorOperatingPointAnimation() {
  const [mode, setMode] = useState<Mode>('bjt')
  const [supply, setSupply] = useState(12)
  const [bjtIb, setBjtIb] = useState(40)
  const [bjtRc, setBjtRc] = useState(3_300)
  const [mosVgs, setMosVgs] = useState(2.6)
  const [mosRd, setMosRd] = useState(2.4)

  const bjt = useMemo(() => computeBjt(bjtIb, bjtRc, supply), [bjtIb, bjtRc, supply])
  const mosfet = useMemo(() => computeMosfet(mosVgs, mosRd, supply), [mosVgs, mosRd, supply])

  const maxCurrent = useMemo(() => {
    if (mode === 'bjt') {
      const extraIb = Math.max(10, bjtIb * 1.5)
      const extraIc = computeBjt(extraIb, bjtRc, supply).icIdeal
      return Math.max(bjt.icSat, bjt.icIdeal, extraIc) * 1.4 || 1e-3
    }
    const extraVgs = Math.max(mosVgs + 0.8, mosfet.vth + 0.2)
    const extraId = computeMosfet(extraVgs, mosRd, supply).idIdeal
    return Math.max(mosfet.idSatLoad, mosfet.idIdeal, extraId) * 1.3 || 1e-3
  }, [mode, bjtIb, bjtRc, bjt.icIdeal, bjt.icSat, mosVgs, mosRd, mosfet.idIdeal, mosfet.idSatLoad, supply, mosfet.vth])

  const mapVoltage = useCallback((voltage: number) => {
    const clamped = Math.max(0, Math.min(supply, voltage))
    return 10 + (clamped / Math.max(1, supply)) * 100
  }, [supply])

  const mapCurrent = useCallback((current: number) => {
    const clamped = Math.max(0, current)
    const normalized = clamped / Math.max(1e-6, maxCurrent)
    return 75 - normalized * 55
  }, [maxCurrent])

  const loadLinePath = useMemo(() => {
    const load = mode === 'bjt' ? bjtRc : mosfet.rd
    const i0 = supply / load
    const path = `M${mapVoltage(0).toFixed(2)},${mapCurrent(i0).toFixed(2)} L${mapVoltage(supply).toFixed(2)},${mapCurrent(0).toFixed(2)}`
    return path
  }, [mode, bjtRc, mosfet.rd, supply, mapVoltage, mapCurrent])

  const qPoint = mode === 'bjt'
    ? { voltage: bjt.vce, current: bjt.ic }
    : { voltage: mosfet.vds, current: mosfet.id }

  const bjtCurves = useMemo(() => {
    if (mode !== 'bjt') return []
    const earlyVoltage = 80
    const baseCurrents = [Math.max(5, bjtIb * 0.5), bjtIb, Math.min(200, bjtIb * 1.8)]
    return baseCurrents.map((ibValue, index) => {
      const ib = ibValue * 1e-6
      const beta = bjt.beta
      const commands: string[] = []
      const steps = 60
      for (let i = 0; i <= steps; i++) {
        const vce = (i / steps) * supply
        const ic = beta * ib * (1 + vce / earlyVoltage)
        commands.push(`${i === 0 ? 'M' : 'L'}${mapVoltage(vce).toFixed(2)},${mapCurrent(ic).toFixed(2)}`)
      }
      return { label: `${ibValue.toFixed(0)} µA`, path: commands.join(' '), index }
    })
  }, [mode, bjtIb, bjt.beta, supply, mapVoltage, mapCurrent])

  const mosfetCurves = useMemo(() => {
    if (mode !== 'mosfet') return []
    const levels = [mosfet.vgs - 0.6, mosfet.vgs, mosfet.vgs + 0.8].map((value) => Math.max(mosfet.vth + 0.2, value))
    return levels.map((vgsLevel, index) => {
      const steps = 60
      const commands: string[] = []
      for (let i = 0; i <= steps; i++) {
        const vds = (i / steps) * supply
        let id = 0
        if (vgsLevel > mosfet.vth) {
          if (vds < vgsLevel - mosfet.vth) {
            id = mosfet.k * ((vgsLevel - mosfet.vth) * vds - (vds * vds) / 2)
          } else {
            id = mosfet.k * Math.pow(vgsLevel - mosfet.vth, 2)
          }
        }
        commands.push(`${i === 0 ? 'M' : 'L'}${mapVoltage(vds).toFixed(2)},${mapCurrent(id).toFixed(2)}`)
      }
      return { label: `${vgsLevel.toFixed(1)} V`, path: commands.join(' '), index }
    })
  }, [mode, mosfet.vgs, mosfet.vth, mosfet.k, supply, mapVoltage, mapCurrent])

  const region = mode === 'bjt' ? bjt.region : mosfet.region
  const gain = mode === 'bjt' ? bjt.av : mosfet.av
  const gm = mode === 'bjt' ? bjt.gm : mosfet.gm

  return (
    <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950 shadow-xl overflow-hidden">
      <div className="px-4 py-3 bg-gradient-to-r from-slate-900 via-slate-800 to-slate-700 text-white">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <p className="text-xs uppercase tracking-widest text-white/70">Point de fonctionnement actif</p>
            <h3 className="text-lg font-semibold">{mode === 'bjt' ? 'BJT polarisation émetteur commun' : 'MOSFET canal N saturé'}</h3>
            <p className="text-xs text-white/70">
              Ajustez la commande d’entrée et la résistance de charge : le point Q se déplace sur la droite de charge et révèle les
              zones de fonctionnement.
            </p>
          </div>
          <div className="flex gap-2">
            <button
              type="button"
              onClick={() => setMode('bjt')}
              className={`rounded-full px-3 py-1 text-xs font-semibold transition-colors ${
                mode === 'bjt' ? 'bg-white text-slate-900' : 'bg-white/10 text-white/80 hover:bg-white/20'
              }`}
            >
              BJT
            </button>
            <button
              type="button"
              onClick={() => setMode('mosfet')}
              className={`rounded-full px-3 py-1 text-xs font-semibold transition-colors ${
                mode === 'mosfet' ? 'bg-white text-slate-900' : 'bg-white/10 text-white/80 hover:bg-white/20'
              }`}
            >
              MOSFET
            </button>
          </div>
        </div>
      </div>

      <div className="grid gap-6 p-6 lg:grid-cols-[0.85fr_1.15fr]">
        <div className="space-y-4">
          <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/80 dark:bg-slate-900/60 p-4">
            <h4 className="text-sm font-semibold text-slate-700 dark:text-slate-100 mb-3">Paramètres</h4>
            <div className="space-y-4 text-sm">
              <div>
                <label className="text-xs uppercase tracking-wide text-slate-500 dark:text-slate-400">Alimentation V_CC</label>
                <input
                  type="range"
                  min={5}
                  max={18}
                  step={0.5}
                  value={supply}
                  onChange={(event) => setSupply(Number(event.target.value))}
                  className="mt-1 w-full"
                />
                <p className="text-xs text-slate-600 dark:text-slate-300 mt-1">{formatVoltage(supply)}</p>
              </div>

              {mode === 'bjt' ? (
                <>
                  <div>
                    <label className="text-xs uppercase tracking-wide text-slate-500 dark:text-slate-400">Courant de base</label>
                    <input
                      type="range"
                      min={5}
                      max={120}
                      step={1}
                      value={bjtIb}
                      onChange={(event) => setBjtIb(Number(event.target.value))}
                      className="mt-1 w-full"
                    />
                    <p className="text-xs text-slate-600 dark:text-slate-300 mt-1">{bjtIb.toFixed(0)} µA</p>
                  </div>
                  <div>
                    <label className="text-xs uppercase tracking-wide text-slate-500 dark:text-slate-400">Résistance de collecteur</label>
                    <input
                      type="range"
                      min={1_000}
                      max={10_000}
                      step={100}
                      value={bjtRc}
                      onChange={(event) => setBjtRc(Number(event.target.value))}
                      className="mt-1 w-full"
                    />
                    <p className="text-xs text-slate-600 dark:text-slate-300 mt-1">{bjtRc.toFixed(0)} Ω</p>
                  </div>
                </>
              ) : (
                <>
                  <div>
                    <label className="text-xs uppercase tracking-wide text-slate-500 dark:text-slate-400">Tension de grille V_GS</label>
                    <input
                      type="range"
                      min={0}
                      max={5}
                      step={0.05}
                      value={mosVgs}
                      onChange={(event) => setMosVgs(Number(event.target.value))}
                      className="mt-1 w-full"
                    />
                    <p className="text-xs text-slate-600 dark:text-slate-300 mt-1">{mosVgs.toFixed(2)} V</p>
                  </div>
                  <div>
                    <label className="text-xs uppercase tracking-wide text-slate-500 dark:text-slate-400">Résistance de drain</label>
                    <input
                      type="range"
                      min={0.5}
                      max={6}
                      step={0.1}
                      value={mosRd}
                      onChange={(event) => setMosRd(Number(event.target.value))}
                      className="mt-1 w-full"
                    />
                    <p className="text-xs text-slate-600 dark:text-slate-300 mt-1">{mosRd.toFixed(2)} Ω</p>
                  </div>
                </>
              )}
            </div>
          </div>

          <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4">
            <h4 className="text-sm font-semibold text-slate-700 dark:text-slate-100 mb-3">Point Q et grandeurs associées</h4>
            <div className="space-y-3 text-sm">
              <div className="flex items-center justify-between">
                <span className="text-slate-500 dark:text-slate-400">V_DS / V_CE</span>
                <span className="font-semibold text-slate-800 dark:text-slate-100">{formatVoltage(qPoint.voltage)}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-slate-500 dark:text-slate-400">Courant de sortie</span>
                <span className="font-semibold text-slate-800 dark:text-slate-100">{formatCurrent(qPoint.current)}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-slate-500 dark:text-slate-400">Transconductance g_m</span>
                <span className="font-semibold text-slate-800 dark:text-slate-100">{formatConductance(gm)}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-slate-500 dark:text-slate-400">Gain petit signal</span>
                <span className="font-semibold text-slate-800 dark:text-slate-100">{formatGain(gain)}</span>
              </div>
              <div className={`inline-flex items-center gap-2 rounded-full px-3 py-1 text-xs font-semibold ${regionStyles[region] ?? ''}`}>
                <span>Régime :</span>
                <span>{region}</span>
              </div>
            </div>
          </div>
        </div>

        <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-900/95 text-white p-5 space-y-4">
          <div>
            <p className="text-xs uppercase tracking-widest text-white/60">Caractéristique I(V)</p>
            <h4 className="text-lg font-semibold">Droite de charge et famille de courbes</h4>
            <p className="text-sm text-white/70">
              Les courbes colorées représentent la sortie pour différentes commandes d’entrée. Le point Q animé montre la zone
              linéaire utile ou les limitations (saturation, blocage, conduction ohmique).
            </p>
          </div>

          <div className="relative h-64">
            <svg viewBox="0 0 120 80" className="absolute inset-0 h-full w-full">
              <line x1={10} y1={75} x2={110} y2={75} stroke="rgba(255,255,255,0.2)" strokeWidth={0.5} />
              <line x1={10} y1={20} x2={110} y2={20} stroke="rgba(255,255,255,0.1)" strokeWidth={0.5} />
              <line x1={10} y1={40} x2={110} y2={40} stroke="rgba(255,255,255,0.1)" strokeWidth={0.5} />
              <line x1={10} y1={60} x2={110} y2={60} stroke="rgba(255,255,255,0.1)" strokeWidth={0.5} />

              <text x={105} y={70} className="fill-white text-[8px]">V_DS/V_CE</text>
              <text x={12} y={16} className="fill-white text-[8px]">I_D/I_C</text>

              <path d={loadLinePath} stroke="url(#loadGradient)" strokeWidth={1.8} fill="none" strokeLinecap="round" />

              <defs>
                <linearGradient id="loadGradient" x1="0%" y1="0%" x2="100%" y2="0%">
                  <stop offset="0%" stopColor="#34d399" />
                  <stop offset="100%" stopColor="#f97316" />
                </linearGradient>
                <linearGradient id="curveGradient1" x1="0%" y1="0%" x2="100%" y2="0%">
                  <stop offset="0%" stopColor="#60a5fa" />
                  <stop offset="100%" stopColor="#a855f7" />
                </linearGradient>
                <linearGradient id="curveGradient2" x1="0%" y1="0%" x2="100%" y2="0%">
                  <stop offset="0%" stopColor="#38bdf8" />
                  <stop offset="100%" stopColor="#f472b6" />
                </linearGradient>
              </defs>

              {mode === 'bjt'
                ? bjtCurves.map((curve, idx) => (
                    <path key={curve.label} d={curve.path} fill="none" stroke="url(#curveGradient1)" strokeWidth={1.2 + idx * 0.2} />
                  ))
                : mosfetCurves.map((curve, idx) => (
                    <path key={curve.label} d={curve.path} fill="none" stroke="url(#curveGradient2)" strokeWidth={1.2 + idx * 0.2} />
                  ))}

              <motion.circle
                cx={mapVoltage(qPoint.voltage)}
                cy={mapCurrent(qPoint.current)}
                r={3.2}
                fill="#f97316"
                initial={{ scale: 0 }}
                animate={{ scale: 1, opacity: [0.4, 1, 0.4] }}
                transition={{ repeat: Infinity, duration: 2.4, ease: 'easeInOut' }}
              />
            </svg>
            <div className="absolute top-2 left-2 text-[10px] text-white/60">
              {mode === 'bjt' ? `Ib = ${bjtIb.toFixed(0)} µA` : `VGS = ${mosVgs.toFixed(2)} V`}
            </div>
            <div className="absolute bottom-2 right-3 text-[10px] text-white/60">
              {mode === 'bjt' ? `β ≈ ${bjt.beta}` : `k = ${mosfet.k.toFixed(2)} A/V²`}
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
