"use client"
import { Fragment, useEffect, useMemo, useRef, useState } from 'react'

type LatchType = 'nor' | 'nand'
type Status = 'hold' | 'set' | 'reset' | 'invalid'

interface Inputs {
  s: 0 | 1
  r: 0 | 1
}

interface LatchState {
  Q: 0 | 1
  notQ: 0 | 1
}

interface HistoryEntry extends LatchState, Inputs {
  id: number
  status: Status
  latch: LatchType
}

const evaluateLatch = (
  latch: LatchType,
  { s, r }: Inputs,
  previous: LatchState
): { next: LatchState; status: Status } => {
  if (latch === 'nor') {
    if (s === 1 && r === 1) {
      return { next: previous, status: 'invalid' }
    }
    if (s === 1) {
      return { next: { Q: 1, notQ: 0 }, status: 'set' }
    }
    if (r === 1) {
      return { next: { Q: 0, notQ: 1 }, status: 'reset' }
    }
    return { next: previous, status: 'hold' }
  }

  // latch === 'nand' (entrées actives à l'état bas)
  if (s === 0 && r === 0) {
    return { next: previous, status: 'invalid' }
  }
  if (s === 0) {
    return { next: { Q: 1, notQ: 0 }, status: 'set' }
  }
  if (r === 0) {
    return { next: { Q: 0, notQ: 1 }, status: 'reset' }
  }
  return { next: previous, status: 'hold' }
}

const statusLabel: Record<Status, string> = {
  hold: 'Maintien',
  set: 'Set (Q = 1)',
  reset: 'Reset (Q = 0)',
  invalid: 'État interdit',
}

const statusClass: Record<Status, string> = {
  hold: 'bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-200',
  set: 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/40 dark:text-emerald-200',
  reset: 'bg-sky-100 text-sky-700 dark:bg-sky-900/40 dark:text-sky-200',
  invalid: 'bg-rose-100 text-rose-700 dark:bg-rose-900/40 dark:text-rose-200',
}

export function SRLatchAnimation() {
  const [latch, setLatch] = useState<LatchType>('nor')
  const [inputs, setInputs] = useState<Inputs>({ s: 0, r: 0 })
  const [state, setState] = useState<LatchState>({ Q: 0, notQ: 1 })
  const [status, setStatus] = useState<Status>('hold')
  const [history, setHistory] = useState<HistoryEntry[]>([])
  const counter = useRef(0)

  useEffect(() => {
    setState((previous) => {
      const { next, status: nextStatus } = evaluateLatch(latch, inputs, previous)
      setStatus(nextStatus)
      counter.current += 1
      setHistory((items) => {
        const entry: HistoryEntry = {
          id: counter.current,
          status: nextStatus,
          latch,
          ...inputs,
          ...next,
        }
        const updated = [...items.slice(-7), entry]
        return updated
      })
      return next
    })
  }, [inputs, latch])

  const isNand = latch === 'nand'
  const signalLabelS = isNand ? "S (actif bas)" : "S"
  const signalLabelR = isNand ? "R (actif bas)" : "R"

  const guidance = useMemo(() => {
    if (status === 'invalid') {
      return isNand
        ? 'S = 0 et R = 0 forcent simultanément les deux sorties à 1. Le modèle se casse: évitez cette combinaison.'
        : 'S = 1 et R = 1 demandent simultanément Q = 1 et Q = 0 — le latch entre dans un état instable.'
    }
    if (status === 'set') {
      return isNand
        ? 'Entrée S tirée à 0 ⇒ la porte de gauche passe à 1, forçant Q = 1 après propagation.'
        : 'Entrée S=1 force la sortie supérieure à 1. L’autre porte bascule pour maintenir ¬Q = 0.'
    }
    if (status === 'reset') {
      return isNand
        ? 'Entrée R à 0 tire Q vers 0. L’autre porte réagit pour remonter ¬Q à 1.'
        : 'Entrée R=1 force Q à 0 tandis que ¬Q monte à 1.'
    }
    return isNand
      ? 'S=R=1: aucune entrée n’est active, le latch conserve son état précédent.'
      : 'S=R=0: les deux portes reçoivent 0 et la boucle maintient l’état mémorisé.'
  }, [status, isNand])

  const timelineSignals = useMemo(() => {
    return history.map((entry) => ({
      id: entry.id,
      S: entry.s,
      R: entry.r,
      Q: entry.Q,
      status: entry.status,
    }))
  }, [history])

  const toggleInput = (key: keyof Inputs) => {
    setInputs((current) => ({
      ...current,
      [key]: current[key] === 1 ? 0 : 1,
    }))
  }

  const handleLatchChange = (type: LatchType) => {
    setLatch(type)
    setInputs(type === 'nor' ? { s: 0, r: 0 } : { s: 1, r: 1 })
    setHistory([])
    counter.current = 0
    setState(type === 'nor' ? { Q: 0, notQ: 1 } : { Q: 1, notQ: 0 })
    setStatus('hold')
  }

  return (
    <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-sm overflow-hidden">
      <div className="grid gap-4 p-4 md:grid-cols-[minmax(0,260px)_1fr]">
        <div className="space-y-4">
          <div className="flex gap-2">
            <button
              type="button"
              onClick={() => handleLatchChange('nor')}
              className={`flex-1 rounded-md px-3 py-1.5 text-sm transition-colors ${
                latch === 'nor'
                  ? 'bg-emerald-600 text-white'
                  : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200'
              }`}
            >
              Latch NOR
            </button>
            <button
              type="button"
              onClick={() => handleLatchChange('nand')}
              className={`flex-1 rounded-md px-3 py-1.5 text-sm transition-colors ${
                latch === 'nand'
                  ? 'bg-emerald-600 text-white'
                  : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200'
              }`}
            >
              Latch NAND
            </button>
          </div>

          <div className="space-y-2">
            <span className="text-xs uppercase tracking-wide text-slate-500">Entrées</span>
            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => toggleInput('s')}
                className={`flex-1 rounded-lg border px-3 py-2 text-sm transition-colors ${
                  inputs.s
                    ? 'border-emerald-500 bg-emerald-50 text-emerald-700 dark:bg-emerald-900/40'
                    : 'border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-600 dark:text-slate-200'
                }`}
              >
                {signalLabelS} = {inputs.s}
              </button>
              <button
                type="button"
                onClick={() => toggleInput('r')}
                className={`flex-1 rounded-lg border px-3 py-2 text-sm transition-colors ${
                  inputs.r
                    ? 'border-emerald-500 bg-emerald-50 text-emerald-700 dark:bg-emerald-900/40'
                    : 'border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-600 dark:text-slate-200'
                }`}
              >
                {signalLabelR} = {inputs.r}
              </button>
            </div>
          </div>

          <div className="rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50/80 dark:bg-slate-800/40 p-3 space-y-2 text-sm">
            <div className="flex justify-between text-xs uppercase tracking-wide text-slate-500">
              <span>Sorties</span>
              <span>État</span>
            </div>
            <div className="flex items-center justify-between">
              <div className="flex gap-4">
                <span className={`font-semibold ${state.Q ? 'text-emerald-600' : 'text-slate-600 dark:text-slate-300'}`}>Q = {state.Q}</span>
                <span className={`font-semibold ${state.notQ ? 'text-emerald-600' : 'text-slate-600 dark:text-slate-300'}`}>
                  ¬Q = {state.notQ}
                </span>
              </div>
              <span className={`rounded-full px-3 py-1 text-xs font-medium ${statusClass[status]}`}>{statusLabel[status]}</span>
            </div>
            <p className="text-xs leading-snug text-slate-600 dark:text-slate-300">{guidance}</p>
          </div>
        </div>

        <div className="space-y-4">
          <div className="relative mx-auto w-full max-w-lg">
            <svg viewBox="0 0 320 200" className="w-full text-slate-600 dark:text-slate-200">
              <defs>
                <linearGradient id="latch-gradient" x1="0" x2="1" y1="0" y2="1">
                  <stop offset="0%" stopColor="#6ee7b7" stopOpacity="0.15" />
                  <stop offset="100%" stopColor="#10b981" stopOpacity="0.05" />
                </linearGradient>
              </defs>
              <rect x={0} y={0} width={320} height={200} fill="url(#latch-gradient)" />

              {/* Entrées */}
              <line x1={10} y1={60} x2={70} y2={60} stroke="currentColor" strokeWidth={4} className={inputs.s ? 'stroke-emerald-500' : ''} />
              <line x1={10} y1={140} x2={70} y2={140} stroke="currentColor" strokeWidth={4} className={inputs.r ? 'stroke-emerald-500' : ''} />
              <text x={12} y={48} className="fill-current text-[12px]">{isNand ? 'S (0 actif)' : 'S'}</text>
              <text x={12} y={176} className="fill-current text-[12px]">{isNand ? 'R (0 actif)' : 'R'}</text>

              {/* Portes logiques */}
              {latch === 'nor' ? (
                <>
                  <path d="M70 30 Q120 100 70 170 L140 170 Q200 140 200 100 Q200 60 140 30 Z" fill="none" stroke="currentColor" strokeWidth={4} />
                  <path d="M120 30 Q170 100 120 170 L190 170 Q250 140 250 100 Q250 60 190 30 Z" fill="none" stroke="currentColor" strokeWidth={4} />
                </>
              ) : (
                <>
                  <path d="M70 30 H150 A45 45 0 0 1 150 170 H70 Z" fill="none" stroke="currentColor" strokeWidth={4} />
                  <path d="M130 30 H210 A45 45 0 0 1 210 170 H130 Z" fill="none" stroke="currentColor" strokeWidth={4} />
                  <circle cx={155} cy={100} r={7} fill="currentColor" className={inputs.s === 0 ? 'fill-emerald-500' : 'fill-current'} />
                  <circle cx={215} cy={100} r={7} fill="currentColor" className={inputs.r === 0 ? 'fill-emerald-500' : 'fill-current'} />
                </>
              )}

              {/* Boucles de rétroaction */}
              <path
                d="M210 100 C250 100 250 50 210 50 L160 50"
                fill="none"
                stroke="currentColor"
                strokeWidth={3}
                className={state.notQ ? 'stroke-emerald-500' : ''}
              />
              <path
                d="M210 100 C250 100 250 150 210 150 L160 150"
                fill="none"
                stroke="currentColor"
                strokeWidth={3}
                className={state.Q ? 'stroke-emerald-500' : ''}
              />

              {/* Sorties */}
              <line x1={250} y1={100} x2={305} y2={100} stroke="currentColor" strokeWidth={4} className={state.Q ? 'stroke-emerald-500' : undefined} />
              <line x1={200} y1={100} x2={200} y2={30} stroke="currentColor" strokeWidth={3} />
              <line x1={250} y1={100} x2={250} y2={170} stroke="currentColor" strokeWidth={3} />
              <circle cx={305} cy={100} r={6} className={state.Q ? 'fill-emerald-500' : 'fill-slate-400'} />
              <circle cx={305} cy={40} r={6} className={state.notQ ? 'fill-emerald-500' : 'fill-slate-400'} />
              <text x={312} y={104} className="fill-current text-[12px]">Q</text>
              <text x={312} y={44} className="fill-current text-[12px]">¬Q</text>
            </svg>
          </div>

          <div className="rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-900/40 p-3">
            <div className="text-xs font-semibold uppercase tracking-wide text-slate-500">Historique des transitions</div>
            <div className="mt-2 grid grid-cols-4 gap-2 text-xs text-slate-600 dark:text-slate-300">
              <span className="font-medium">S</span>
              <span className="font-medium">R</span>
              <span className="font-medium">Q</span>
              <span className="font-medium">État</span>
              {timelineSignals.length === 0 && (
                <div className="col-span-4 text-slate-400 dark:text-slate-500">Aucun évènement pour le moment.</div>
              )}
              {timelineSignals.map((item) => (
                <Fragment key={item.id}>
                  <span className={item.S ? 'text-emerald-600 font-semibold' : ''}>{item.S}</span>
                  <span className={item.R ? 'text-emerald-600 font-semibold' : ''}>{item.R}</span>
                  <span className={item.Q ? 'text-emerald-600 font-semibold' : ''}>{item.Q}</span>
                  <span className={`${statusClass[item.status]} rounded-full text-center px-2 py-0.5`}>{statusLabel[item.status]}</span>
                </Fragment>
              ))}
            </div>
          </div>
        </div>
      </div>

      <div className="border-t border-slate-200 dark:border-slate-800 bg-slate-50/80 dark:bg-slate-900/60 px-4 py-3 text-xs text-slate-600 dark:text-slate-300">
        Astuce — pour mémoriser : latch NOR actif haut ⇒ consigne Set/Reset logique classique. Latch NAND actif bas ⇒ renommez mentalement S,R en ¬S, ¬R : une entrée à 0 est l’évènement actif.
      </div>
    </div>
  )
}
