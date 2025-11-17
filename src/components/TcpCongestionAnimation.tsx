"use client"

import { useMemo, useState } from 'react'
import { motion } from 'framer-motion'

type LossEvent = {
  round: number
  type: 'timeout' | 'fast-retransmit'
}

type Scenario = {
  id: string
  name: string
  description: string
  rtts: number
  initialCwnd: number
  initialSsthresh: number
  lossEvents: LossEvent[]
  notes: string
}

type Point = {
  rtt: number
  cwnd: number
  ssthresh: number
  phase: 'slow-start' | 'avoidance' | 'recovery'
  event?: LossEvent
}

const scenarios: Scenario[] = [
  {
    id: 'lan',
    name: 'LAN stable',
    description: 'Lien local rapide, une perte sporadique. Observe la transition slow start → avoidance.',
    rtts: 16,
    initialCwnd: 1,
    initialSsthresh: 32,
    lossEvents: [{ round: 9, type: 'fast-retransmit' }],
    notes: 'Après une perte détectée rapidement (triple ACK), TCP Reno passe en fast recovery sans repartir de 1.',
  },
  {
    id: 'wan',
    name: 'WAN à forte latence',
    description: 'Lien transcontinental: slow start plus long puis timeout sévère.',
    rtts: 18,
    initialCwnd: 1,
    initialSsthresh: 20,
    lossEvents: [{ round: 12, type: 'timeout' }],
    notes: 'Le timeout réduit drastiquement la fenêtre; le débit chute car il faut reconstruire la fenêtre.',
  },
  {
    id: 'wifi',
    name: 'Wi-Fi bruité',
    description: 'Multiples pertes légères, cwnd oscille autour du seuil.',
    rtts: 20,
    initialCwnd: 1,
    initialSsthresh: 18,
    lossEvents: [
      { round: 7, type: 'fast-retransmit' },
      { round: 14, type: 'fast-retransmit' },
    ],
    notes: 'Les pertes non congestionnelles sont traitées comme de la congestion: cwnd tombe régulièrement.',
  },
]

function simulate({ rtts, initialCwnd, initialSsthresh, lossEvents }: Scenario): Point[] {
  const eventsByRound = new Map(lossEvents.map((event) => [event.round, event]))
  const points: Point[] = []

  let cwnd = initialCwnd
  let ssthresh = initialSsthresh
  let phase: Point['phase'] = 'slow-start'

  for (let rtt = 1; rtt <= rtts; rtt++) {
    const event = eventsByRound.get(rtt)

    if (event?.type === 'timeout') {
      ssthresh = Math.max(2, Math.floor(cwnd / 2))
      cwnd = 1
      phase = 'slow-start'
    } else if (event?.type === 'fast-retransmit') {
      ssthresh = Math.max(2, Math.floor(cwnd / 2))
      cwnd = ssthresh + 3
      phase = 'recovery'
    } else if (phase === 'slow-start') {
      cwnd *= 2
      if (cwnd >= ssthresh) {
        phase = 'avoidance'
      }
    } else if (phase === 'avoidance') {
      cwnd += 1
    } else if (phase === 'recovery') {
      cwnd = ssthresh
      phase = 'avoidance'
    }

    points.push({
      rtt,
      cwnd,
      ssthresh,
      phase: event?.type === 'timeout' ? 'slow-start' : phase,
      event,
    })
  }

  return points
}

const phaseColors: Record<Point['phase'], string> = {
  'slow-start': 'from-emerald-500 to-emerald-400',
  avoidance: 'from-sky-500 to-blue-500',
  recovery: 'from-amber-500 to-orange-500',
}

const phaseLabels: Record<Point['phase'], string> = {
  'slow-start': 'Slow start',
  avoidance: 'Congestion avoidance',
  recovery: 'Fast recovery',
}

export function TcpCongestionAnimation() {
  const [scenario, setScenario] = useState(scenarios[0])
  const points = useMemo(() => simulate(scenario), [scenario])
  const [activeIndex, setActiveIndex] = useState(0)

  const maxCwnd = Math.max(...points.map((point) => point.cwnd))
  const height = 180
  const width = 560

  const path = points
    .map((point) => {
      const x = ((point.rtt - 1) / (points.length - 1 || 1)) * width
      const y = height - (point.cwnd / maxCwnd) * (height - 20)
      return `${x},${y}`
    })
    .join(' ')

  const active = points[activeIndex]

  return (
    <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white/80 dark:bg-slate-900/60 backdrop-blur p-5 space-y-4">
      <div className="flex flex-col gap-3 md:flex-row md:items-start md:justify-between">
        <div>
          <h3 className="text-lg font-semibold text-slate-900 dark:text-slate-100">TCP Reno : fenêtre de congestion</h3>
          <p className="text-sm text-slate-600 dark:text-slate-300 max-w-xl">
            Parcourez les RTT pour voir comment la fenêtre d’envoi (<code>cwnd</code>) évolue selon les pertes. Les pertes par timeout et celles détectées par triple ACK n’ont pas le même impact.
          </p>
        </div>
        <div className="md:w-64 space-y-2">
          <label className="block text-sm font-medium text-slate-700 dark:text-slate-200">Scénario</label>
          <select
            className="w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-white/90 dark:bg-slate-900 px-3 py-2 text-sm"
            value={scenario.id}
            onChange={(event) => {
              const next = scenarios.find((candidate) => candidate.id === event.target.value) ?? scenarios[0]
              setScenario(next)
              setActiveIndex(0)
            }}
          >
            {scenarios.map((candidate) => (
              <option key={candidate.id} value={candidate.id}>
                {candidate.name}
              </option>
            ))}
          </select>
          <p className="text-xs text-slate-500 dark:text-slate-400">{scenario.description}</p>
        </div>
      </div>

      <div className="relative overflow-hidden rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950">
        <svg viewBox={`0 0 ${width} ${height}`} className="w-full" role="img" aria-label="Évolution de la fenêtre de congestion">
          <defs>
            <linearGradient id="cwndGradient" x1="0" x2="1" y1="0" y2="0">
              <stop offset="0%" stopColor="#34d399" />
              <stop offset="100%" stopColor="#3b82f6" />
            </linearGradient>
          </defs>
          <rect x={0} y={0} width={width} height={height} fill="url(#cwndGradient)" opacity={0.06} />
          <polyline points={path} fill="none" stroke="url(#cwndGradient)" strokeWidth={3} strokeLinecap="round" strokeLinejoin="round" />
          {points.map((point) => {
            const x = ((point.rtt - 1) / (points.length - 1 || 1)) * width
            const y = height - (point.cwnd / maxCwnd) * (height - 20)
            const color = point.event?.type === 'timeout' ? '#f97316' : point.event?.type === 'fast-retransmit' ? '#facc15' : '#334155'
            return (
              <g key={point.rtt}>
                <circle cx={x} cy={y} r={point.rtt === active.rtt ? 6 : 4} fill={color} />
              </g>
            )
          })}
        </svg>
        <motion.div
          layout
          className="absolute inset-x-0 bottom-0 flex gap-2 px-4 py-3 text-xs text-slate-500 dark:text-slate-400"
        >
          {(['slow-start', 'avoidance', 'recovery'] as const).map((phase) => (
            <div key={phase} className="flex items-center gap-2">
              <span className={`h-2 w-10 rounded-full bg-gradient-to-r ${phaseColors[phase]}`} />
              <span>{phaseLabels[phase]}</span>
            </div>
          ))}
        </motion.div>
      </div>

      <div className="space-y-3">
        <label className="block text-sm font-medium text-slate-700 dark:text-slate-200">
          RTT sélectionné : {active.rtt}
        </label>
        <input
          type="range"
          min={0}
          max={points.length - 1}
          value={activeIndex}
          onChange={(event) => setActiveIndex(Number(event.target.value))}
          className="w-full accent-blue-500"
        />
        <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-100/60 dark:bg-slate-900/60 px-4 py-3 text-sm text-slate-700 dark:text-slate-300">
          <div className="flex flex-wrap gap-4 text-xs uppercase tracking-wide text-slate-500 dark:text-slate-400">
            <span className="text-slate-700 dark:text-slate-200">
              Phase : <strong className="font-semibold text-slate-900 dark:text-slate-100">{phaseLabels[active.phase]}</strong>
            </span>
            <span>
              cwnd ≈ <strong className="font-semibold text-slate-900 dark:text-slate-100">{active.cwnd.toFixed(1)}</strong> MSS
            </span>
            <span>
              ssthresh ≈ <strong className="font-semibold text-slate-900 dark:text-slate-100">{active.ssthresh.toFixed(1)}</strong>
            </span>
          </div>
          {active.event && (
            <p className="mt-2 text-xs text-amber-600 dark:text-amber-400">
              {active.event.type === 'timeout'
                ? 'Timeout : cwnd repart à 1 et ssthresh est divisé par 2.'
                : 'Triple ACK : fast retransmit/recovery, cwnd retombe à ssthresh.'}
            </p>
          )}
          {!active.event && active.phase === 'avoidance' && (
            <p className="mt-2 text-xs text-slate-500 dark:text-slate-400">
              Croissance linéaire : +1 MSS par RTT ; le débit augmente doucement pour éviter de saturer le lien.
            </p>
          )}
          {!active.event && active.phase === 'slow-start' && (
            <p className="mt-2 text-xs text-slate-500 dark:text-slate-400">
              Slow start double cwnd à chaque RTT tant que la limite <code>ssthresh</code> n’est pas atteinte.
            </p>
          )}
        </div>
        <p className="text-xs text-slate-500 dark:text-slate-400">{scenario.notes}</p>
      </div>
    </div>
  )
}
