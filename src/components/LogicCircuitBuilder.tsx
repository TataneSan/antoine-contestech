"use client"
import { Fragment, useMemo, useRef, useState } from 'react'
import type { PointerEvent as ReactPointerEvent } from 'react'

type GateType = 'AND' | 'OR' | 'NAND' | 'NOR' | 'XOR' | 'XNOR' | 'NOT'
type InputSource = 'A' | 'B' | 'C' | 'const0' | 'const1' | `gate-${number}`

interface GateNode {
  id: number
  type: GateType
  inputA: InputSource
  inputB: InputSource
  position: { x: number; y: number }
}

interface BaseInputs {
  A: 0 | 1
  B: 0 | 1
  C: 0 | 1
}

interface DragState {
  id: number
  offsetX: number
  offsetY: number
  pointerId: number
}

const gateSymbols: Record<GateType, string> = {
  AND: '∧',
  OR: '∨',
  NAND: '⊼',
  NOR: '⊽',
  XOR: '⊕',
  XNOR: '⊙',
  NOT: '¬',
}

const clamp = (value: number, min: number, max: number) => Math.min(Math.max(value, min), max)

const gateDefinition: Record<GateType, { label: string; description: string }> = {
  AND: { label: 'AND', description: 'Sortie = 1 si les deux entrées valent 1.' },
  OR: { label: 'OR', description: 'Sortie = 1 si au moins une entrée vaut 1.' },
  NAND: { label: 'NAND', description: 'Inverse de AND. Sortie = 0 seulement si les deux entrées valent 1.' },
  NOR: { label: 'NOR', description: 'Inverse de OR. Sortie = 1 seulement si les deux entrées valent 0.' },
  XOR: { label: 'XOR', description: 'Sortie = 1 si une seule des entrées vaut 1.' },
  XNOR: { label: 'XNOR', description: 'Sortie = 1 si les entrées sont identiques.' },
  NOT: { label: 'NOT', description: 'Inverse une entrée unique.' },
}

const computeGate = (type: GateType, a: number, b: number | null): number => {
  switch (type) {
    case 'AND':
      return a & (b ?? 0)
    case 'OR':
      return a | (b ?? 0)
    case 'NAND':
      return 1 - (a & (b ?? 0))
    case 'NOR':
      return 1 - (a | (b ?? 0))
    case 'XOR':
      return a ^ (b ?? 0)
    case 'XNOR':
      return 1 - (a ^ (b ?? 0))
    case 'NOT':
      return 1 - a
    default:
      return 0
  }
}

type EvaluationMap = Map<number, { value: number; expression: string }>

const resolveSource = (
  source: InputSource,
  base: BaseInputs,
  evaluations: EvaluationMap
): { value: number; description: string } => {
  switch (source) {
    case 'A':
      return { value: base.A, description: 'A' }
    case 'B':
      return { value: base.B, description: 'B' }
    case 'C':
      return { value: base.C, description: 'C' }
    case 'const0':
      return { value: 0, description: '0' }
    case 'const1':
      return { value: 1, description: '1' }
    default: {
      const id = Number(source.split('-')[1])
      const fromGate = evaluations.get(id)
      if (!Number.isFinite(id) || !fromGate) {
        return { value: 0, description: `g${id}` }
      }
      return { value: fromGate.value, description: fromGate.expression }
    }
  }
}

const evaluateCircuit = (gates: GateNode[], base: BaseInputs): EvaluationMap => {
  const evaluations: EvaluationMap = new Map()

  gates.forEach((gate) => {
    const input1 = resolveSource(gate.inputA, base, evaluations)
    const input2 = gate.type === 'NOT' ? { value: 0, description: '' } : resolveSource(gate.inputB, base, evaluations)
    const value = computeGate(gate.type, input1.value, gate.type === 'NOT' ? null : input2.value)
    const symbol = gateSymbols[gate.type]
    const expression = gate.type === 'NOT'
      ? `${symbol}(${input1.description})`
      : `(${input1.description} ${symbol} ${input2.description})`

    evaluations.set(gate.id, { value, expression })
  })

  return evaluations
}

const baseAnchors: Array<{ key: InputSource; x: number; y: number; label: string }> = [
  { key: 'A', x: 24, y: 70, label: 'A' },
  { key: 'B', x: 24, y: 150, label: 'B' },
  { key: 'C', x: 24, y: 230, label: 'C' },
  { key: 'const1', x: 24, y: 310, label: '1' },
  { key: 'const0', x: 24, y: 370, label: '0' },
]

const gateWidth = 168
const gateHeight = 108

export function LogicCircuitBuilder() {
  const [baseInputs, setBaseInputs] = useState<BaseInputs>({ A: 1, B: 0, C: 1 })
  const [gates, setGates] = useState<GateNode[]>([])
  const [newGateType, setNewGateType] = useState<GateType>('AND')
  const dragState = useRef<DragState | null>(null)
  const idCounter = useRef(1)
  const containerRef = useRef<HTMLDivElement>(null)

  const evaluations = useMemo(() => evaluateCircuit(gates, baseInputs), [gates, baseInputs])
  const lastGate = gates[gates.length - 1]
  const finalValue = lastGate ? evaluations.get(lastGate.id)?.value ?? 0 : null
  const finalExpression = lastGate ? evaluations.get(lastGate.id)?.expression ?? '' : ''

  const addGate = () => {
    setGates((current) => {
      const newId = idCounter.current++
      const previous = current[current.length - 1]
      const defaultInputB: InputSource = previous ? (`gate-${previous.id}` as const) : 'B'
      const initialX = 200 + current.length * 180
      const initialY = 120 + (current.length % 2) * 140
      return [
        ...current,
        {
          id: newId,
          type: newGateType,
          inputA: 'A',
          inputB: newGateType === 'NOT' ? 'const0' : defaultInputB,
          position: { x: initialX, y: initialY },
        },
      ]
    })
  }

  const removeGate = (id: number) => {
    setGates((current) => {
      const next = current
        .filter((gate) => gate.id !== id)
        .map((gate) => {
          const remap = (source: InputSource): InputSource => (source === `gate-${id}` ? 'A' : source)
          if (gate.type === 'NOT') {
            return { ...gate, inputA: remap(gate.inputA) }
          }
          return { ...gate, inputA: remap(gate.inputA), inputB: remap(gate.inputB) }
        })
      return next
    })
  }

  const updateGate = (id: number, updates: Partial<Omit<GateNode, 'id'>>) => {
    setGates((current) => current.map((gate) => (gate.id === id ? { ...gate, ...updates } : gate)))
  }

  const toggleBase = (key: keyof BaseInputs) => {
    setBaseInputs((current) => ({ ...current, [key]: current[key] ? 0 : 1 }))
  }

  const handlePointerDown = (event: ReactPointerEvent<HTMLDivElement>, gate: GateNode) => {
    const container = containerRef.current
    if (!container) return
    const bounds = container.getBoundingClientRect()
    dragState.current = {
      id: gate.id,
      offsetX: event.clientX - bounds.left - gate.position.x,
      offsetY: event.clientY - bounds.top - gate.position.y,
      pointerId: event.pointerId,
    }
    container.setPointerCapture(event.pointerId)
    event.preventDefault()
  }

  const handlePointerMove = (event: ReactPointerEvent<HTMLDivElement>) => {
    const drag = dragState.current
    if (!drag || drag.pointerId !== event.pointerId) return
    const container = containerRef.current
    if (!container) return
    const bounds = container.getBoundingClientRect()
    const rawX = event.clientX - bounds.left - drag.offsetX
    const rawY = event.clientY - bounds.top - drag.offsetY
    const maxX = bounds.width - gateWidth - 24
    const maxY = bounds.height - gateHeight - 24

    setGates((current) =>
      current.map((gate) =>
        gate.id === drag.id
          ? {
              ...gate,
              position: {
                x: clamp(rawX, 120, Math.max(120, maxX)),
                y: clamp(rawY, 20, Math.max(20, maxY)),
              },
            }
          : gate
      )
    )
  }

  const handlePointerUp = (event: ReactPointerEvent<HTMLDivElement>) => {
    const drag = dragState.current
    if (!drag || drag.pointerId !== event.pointerId) return
    containerRef.current?.releasePointerCapture(event.pointerId)
    dragState.current = null
  }

  const readSourceValue = (source: InputSource): number => {
    switch (source) {
      case 'A':
        return baseInputs.A
      case 'B':
        return baseInputs.B
      case 'C':
        return baseInputs.C
      case 'const0':
        return 0
      case 'const1':
        return 1
      default: {
        const id = Number(source.split('-')[1])
        return evaluations.get(id)?.value ?? 0
      }
    }
  }

  const connectionPaths = useMemo(() => {
    const lines: Array<{ id: string; d: string; active: boolean }> = []
    const anchors = new Map<number, { inputA: { x: number; y: number }; inputB: { x: number; y: number }; output: { x: number; y: number } }>()

    gates.forEach((gate) => {
      anchors.set(gate.id, {
        inputA: { x: gate.position.x, y: gate.position.y + gateHeight * 0.35 },
        inputB: { x: gate.position.x, y: gate.position.y + gateHeight * 0.7 },
        output: { x: gate.position.x + gateWidth, y: gate.position.y + gateHeight * 0.5 },
      })
    })

    const makePath = (from: { x: number; y: number }, to: { x: number; y: number }) => {
      const midX = (from.x + to.x) / 2
      return `M ${from.x} ${from.y} C ${midX} ${from.y}, ${midX} ${to.y}, ${to.x} ${to.y}`
    }

    gates.forEach((gate) => {
      const anchor = anchors.get(gate.id)
      if (!anchor) return

      const inputs: Array<{ source: InputSource; target: { x: number; y: number } }> = [
        { source: gate.inputA, target: anchor.inputA },
      ]
      if (gate.type !== 'NOT') {
        inputs.push({ source: gate.inputB, target: anchor.inputB })
      }

      inputs.forEach((input, idx) => {
        const value = readSourceValue(input.source)
        if (input.source.startsWith('gate-')) {
          const otherId = Number(input.source.split('-')[1])
          const otherAnchor = anchors.get(otherId)
          if (!otherAnchor) return
          const path = makePath(otherAnchor.output, input.target)
          lines.push({ id: `${gate.id}-${idx}`, d: path, active: Boolean(value) })
          return
        }
        const base = baseAnchors.find((anchor) => anchor.key === input.source)
        if (!base) return
        const from = { x: base.x + 10, y: base.y }
        const path = makePath(from, input.target)
        lines.push({ id: `${gate.id}-${idx}`, d: path, active: Boolean(value) })
      })
    })

    return lines
  }, [gates, evaluations, baseInputs])

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap gap-3 items-center">
        <span className="text-xs font-semibold uppercase tracking-wide text-slate-500">Entrées de base</span>
        {(['A', 'B', 'C'] as Array<keyof BaseInputs>).map((key) => (
          <button
            key={key}
            type="button"
            onClick={() => toggleBase(key)}
            className={`rounded-full px-3 py-1 text-sm transition-colors border ${
              baseInputs[key]
                ? 'border-emerald-500 bg-emerald-50 text-emerald-700 dark:bg-emerald-900/40'
                : 'border-slate-300 dark:border-slate-700 bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-200'
            }`}
          >
            {key} = {baseInputs[key]}
          </button>
        ))}
        <div className="ml-auto flex gap-2 text-sm">
          <select
            value={newGateType}
            onChange={(event) => setNewGateType(event.target.value as GateType)}
            className="rounded-md border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-1.5"
          >
            {(Object.keys(gateDefinition) as GateType[]).map((type) => (
              <option key={type} value={type}>{gateDefinition[type].label}</option>
            ))}
          </select>
          <button
            type="button"
            onClick={addGate}
            className="rounded-md bg-emerald-600 text-white px-3 py-1.5 text-sm shadow hover:bg-emerald-700"
          >
            Ajouter une porte
          </button>
          <button
            type="button"
            onClick={() => {
              setGates([])
              dragState.current = null
              idCounter.current = 1
            }}
            disabled={!gates.length}
            className="rounded-md border border-slate-300 dark:border-slate-700 px-3 py-1.5 text-sm text-slate-600 dark:text-slate-300 disabled:opacity-40"
          >
            Réinitialiser
          </button>
        </div>
      </div>

      <div
        ref={containerRef}
        className="relative w-full min-h-[420px] border border-slate-200 dark:border-slate-800 rounded-xl bg-white dark:bg-slate-950/40 overflow-hidden"
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
      >
        <svg className="absolute inset-0 pointer-events-none w-full h-full">
          <defs>
            <linearGradient id="circuit-gradient" x1="0" x2="1" y1="0" y2="1">
              <stop offset="0%" stopColor="#6ee7b7" stopOpacity="0.25" />
              <stop offset="100%" stopColor="#0ea5e9" stopOpacity="0.08" />
            </linearGradient>
          </defs>
          <rect x={0} y={0} width="100%" height="100%" fill="url(#circuit-gradient)" opacity={0.18} />

          {baseAnchors.map((anchor) => {
            const value = anchor.key === 'const1' ? 1 : anchor.key === 'const0' ? 0 : baseInputs[anchor.key as keyof BaseInputs]
            return (
              <Fragment key={anchor.key}>
                <circle
                  cx={anchor.x}
                  cy={anchor.y}
                  r={10}
                  fill={value ? '#10b981' : '#475569'}
                  opacity={value ? 0.85 : 0.35}
                />
                <text
                  x={anchor.x}
                  y={anchor.y + 4}
                  textAnchor="middle"
                  className="text-[12px] fill-slate-600 dark:fill-slate-300"
                >
                  {anchor.label}
                </text>
              </Fragment>
            )
          })}

          {connectionPaths.map((path) => (
            <path
              key={path.id}
              d={path.d}
              fill="none"
              stroke={path.active ? '#059669' : 'rgba(148, 163, 184, 0.45)'}
              strokeWidth={2.4}
              strokeLinecap="round"
              strokeLinejoin="round"
              opacity={path.active ? 0.95 : 0.5}
            />
          ))}
        </svg>

        {gates.map((gate, index) => {
          const definition = gateDefinition[gate.type]
          const gateLabel = `G${index + 1}`
          const availableSources: Array<{ value: InputSource; label: string }> = [
            { value: 'A', label: 'A' },
            { value: 'B', label: 'B' },
            { value: 'C', label: 'C' },
            { value: 'const1', label: '1' },
            { value: 'const0', label: '0' },
          ]
          gates.slice(0, index).forEach((other, idx) => {
            availableSources.push({ value: `gate-${other.id}` as InputSource, label: `G${idx + 1}` })
          })

          return (
            <div
              key={gate.id}
              className="absolute"
              style={{ left: gate.position.x, top: gate.position.y, width: gateWidth, height: gateHeight }}
            >
              <div className="h-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 shadow-lg shadow-emerald-900/10 flex flex-col">
                <div
                  className="flex items-center justify-between px-3 py-2 border-b border-slate-200 dark:border-slate-800 text-xs text-slate-500 uppercase tracking-wide cursor-grab active:cursor-grabbing"
                  onPointerDown={(event) => handlePointerDown(event, gate)}
                >
                  <span>{gateLabel} • {definition.label}</span>
                  <button
                    type="button"
                    onClick={() => removeGate(gate.id)}
                    className="text-slate-400 hover:text-rose-500"
                  >
                    ✕
                  </button>
                </div>

                <div className="flex-1 space-y-2 px-3 py-2 text-xs text-slate-600 dark:text-slate-300">
                  <div className="font-medium text-slate-700 dark:text-slate-200">{definition.description}</div>

                  <label className="flex flex-col gap-1">
                    <span className="font-semibold">Entrée 1</span>
                    <select
                      value={gate.inputA}
                      onChange={(event) => updateGate(gate.id, { inputA: event.target.value as InputSource })}
                      className="rounded-md border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-2 py-1"
                    >
                      {availableSources.map((option) => (
                        <option key={option.value} value={option.value}>{option.label}</option>
                      ))}
                    </select>
                  </label>

                  {gate.type !== 'NOT' && (
                    <label className="flex flex-col gap-1">
                      <span className="font-semibold">Entrée 2</span>
                      <select
                        value={gate.inputB}
                        onChange={(event) => updateGate(gate.id, { inputB: event.target.value as InputSource })}
                        className="rounded-md border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-2 py-1"
                      >
                        {availableSources.map((option) => (
                          <option key={option.value} value={option.value}>{option.label}</option>
                        ))}
                      </select>
                    </label>
                  )}

                  <label className="flex flex-col gap-1">
                    <span className="font-semibold">Type de porte</span>
                    <select
                      value={gate.type}
                      onChange={(event) => {
                        const newType = event.target.value as GateType
                        updateGate(gate.id, {
                          type: newType,
                          inputB: newType === 'NOT' ? 'const0' : gate.inputB,
                        })
                      }}
                      className="rounded-md border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-2 py-1"
                    >
                      {(Object.keys(gateDefinition) as GateType[]).map((type) => (
                        <option key={type} value={type}>{gateDefinition[type].label}</option>
                      ))}
                    </select>
                  </label>
                </div>

                <div className="px-3 py-2 border-t border-slate-200 dark:border-slate-800 text-xs text-slate-500 dark:text-slate-400">
                  Sortie actuelle: <span className="font-semibold text-slate-800 dark:text-slate-200">{evaluations.get(gate.id)?.value ?? 0}</span>
                </div>
              </div>
            </div>
          )
        })}
      </div>

      <div className="rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 px-4 py-3 text-sm text-slate-700 dark:text-slate-200">
        <div className="flex flex-wrap gap-4 items-center">
          <span className="font-semibold">Sortie globale:</span>
          {finalValue === null ? (
            <span>Aucune porte pour le moment.</span>
          ) : (
            <>
              <span className="text-lg font-bold text-emerald-600 dark:text-emerald-400">{finalValue}</span>
              <span className="text-xs text-slate-500 dark:text-slate-400">Expression: {finalExpression}</span>
            </>
          )}
        </div>
      </div>

      {!!gates.length && (
        <div className="rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-900/40 p-4">
          <div className="text-xs font-semibold uppercase tracking-wide text-slate-500 mb-2">Détails des portes</div>
          <div className="overflow-auto">
            <table className="min-w-full text-xs text-left">
              <thead className="text-slate-500 dark:text-slate-400">
                <tr>
                  <th className="py-1 pr-3 font-medium">Gate</th>
                  <th className="py-1 pr-3 font-medium">Expression</th>
                  <th className="py-1 pr-3 font-medium text-right">Sortie</th>
                </tr>
              </thead>
              <tbody className="text-slate-700 dark:text-slate-300">
                {gates.map((gate, index) => {
                  const evalInfo = evaluations.get(gate.id)
                  return (
                    <tr key={gate.id} className="border-t border-slate-200 dark:border-slate-800">
                      <td className="py-1 pr-3">G{index + 1} ({gateDefinition[gate.type].label})</td>
                      <td className="py-1 pr-3 font-mono text-[11px] text-slate-600 dark:text-slate-400">{evalInfo?.expression ?? '—'}</td>
                      <td className="py-1 pr-3 text-right font-semibold">{evalInfo?.value ?? 0}</td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  )
}
