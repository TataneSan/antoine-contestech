"use client"
import { useMemo, useState } from 'react'

const gates = [
  { id: 'and', name: 'AND', description: 'Sortie à 1 seulement si les deux entrées valent 1.', expression: 'A · B' },
  { id: 'or', name: 'OR', description: 'Sortie à 1 si au moins une entrée vaut 1.', expression: 'A + B' },
  { id: 'nand', name: 'NAND', description: 'Inverse de AND : 0 uniquement si A et B valent 1.', expression: '¬(A · B)' },
  { id: 'nor', name: 'NOR', description: 'Inverse de OR : 1 seulement si A et B valent 0.', expression: '¬(A + B)' },
  { id: 'xor', name: 'XOR', description: 'Sortie à 1 si exactement une entrée vaut 1.', expression: 'A ⊕ B' },
  { id: 'xnor', name: 'XNOR', description: 'Sortie à 1 si A et B sont identiques.', expression: '¬(A ⊕ B)' },
  { id: 'not', name: 'NOT', description: 'Inverse une seule entrée.', expression: '¬A' },
] as const

type GateId = typeof gates[number]['id']

const truthRows = (gate: GateId) => {
  if (gate === 'not') {
    return [
      { A: 0, B: null, out: 1 },
      { A: 1, B: null, out: 0 },
    ]
  }
  const rows = [] as { A: number; B: number; out: number }[]
  for (let a = 0; a <= 1; a++) {
    for (let b = 0; b <= 1; b++) {
      rows.push({ A: a, B: b, out: computeGate(gate, a, b) })
    }
  }
  return rows
}

const computeGate = (gate: GateId, a: number, b: number | null): number => {
  switch (gate) {
    case 'and':
      return a & (b ?? 0)
    case 'or':
      return a | (b ?? 0)
    case 'nand':
      return 1 - (a & (b ?? 0))
    case 'nor':
      return 1 - (a | (b ?? 0))
    case 'xor':
      return (a ^ (b ?? 0))
    case 'xnor':
      return 1 - (a ^ (b ?? 0))
    case 'not':
      return 1 - a
    default:
      return 0
  }
}

const drawSymbol = (gate: GateId) => {
  switch (gate) {
    case 'and':
    case 'nand':
      return (
        <>
          <path d="M25 30 H55 A15 15 0 0 1 55 70 H25 Z" />
          {gate === 'nand' && <circle cx={62} cy={50} r={4} />}
        </>
      )
    case 'or':
    case 'nor':
      return (
        <>
          <path d="M25 30 Q42 50 25 70 L45 70 Q60 58 60 50 Q60 42 45 30 Z" />
          {gate === 'nor' && <circle cx={63} cy={50} r={4} />}
        </>
      )
    case 'xor':
    case 'xnor':
      return (
        <>
          <path d="M22 30 Q40 50 22 70" strokeWidth={2} stroke="currentColor" fill="none" />
          <path d="M27 30 Q44 50 27 70 L47 70 Q62 58 62 50 Q62 42 47 30 Z" />
          {gate === 'xnor' && <circle cx={65} cy={50} r={4} />}
        </>
      )
    case 'not':
      return (
        <>
          <path d="M30 30 L60 50 L30 70 Z" />
          <circle cx={65} cy={50} r={4} />
        </>
      )
    default:
      return null
  }
}

export function LogicGateAnimation() {
  const [gateId, setGateId] = useState<GateId>('and')
  const [inputA, setInputA] = useState(0)
  const [inputB, setInputB] = useState(0)

  const gate = gates.find((g) => g.id === gateId)!
  const output = useMemo(() => computeGate(gateId, inputA, gateId === 'not' ? null : inputB), [gateId, inputA, inputB])
  const rows = useMemo(() => truthRows(gateId), [gateId])

  return (
    <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-sm">
      <div className="flex flex-col md:flex-row">
        <div className="md:w-1/2 border-r border-slate-200 dark:border-slate-800 p-4 space-y-4">
          <div>
            <label className="text-xs text-slate-500 uppercase tracking-wide">Porte</label>
            <select
              value={gateId}
              onChange={(event) => {
                const id = event.target.value as GateId
                setGateId(id)
                if (id === 'not') setInputB(0)
              }}
              className="mt-1 w-full rounded-md border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 px-3 py-2 text-sm"
            >
              {gates.map((g) => (
                <option key={g.id} value={g.id}>{g.name}</option>
              ))}
            </select>
          </div>

          <div className="flex gap-4">
            <button
              type="button"
              onClick={() => setInputA(inputA ? 0 : 1)}
              className={`flex-1 rounded-lg border px-3 py-2 text-sm transition-colors ${inputA ? 'border-emerald-500 bg-emerald-50 text-emerald-700 dark:bg-emerald-900/40' : 'border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-600 dark:text-slate-200'}`}
            >
              A = {inputA}
            </button>
            {gateId !== 'not' && (
              <button
                type="button"
                onClick={() => setInputB(inputB ? 0 : 1)}
                className={`flex-1 rounded-lg border px-3 py-2 text-sm transition-colors ${inputB ? 'border-emerald-500 bg-emerald-50 text-emerald-700 dark:bg-emerald-900/40' : 'border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-600 dark:text-slate-200'}`}
              >
                B = {inputB}
              </button>
            )}
          </div>

          <div className="rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50/80 dark:bg-slate-800/40 p-3 text-sm" role="status">
            <div className="flex justify-between text-xs uppercase tracking-wide text-slate-500">
              <span>Expression</span><span>Résultat</span>
            </div>
            <div className="mt-1 flex items-center justify-between text-base font-semibold text-slate-800 dark:text-slate-100">
              <span>{gate.expression}</span>
              <span className={output ? 'text-emerald-600' : 'text-rose-500'}>{output}</span>
            </div>
            <p className="mt-2 text-xs text-slate-500 dark:text-slate-300 leading-snug">{gate.description}</p>
          </div>
        </div>

        <div className="md:w-1/2 p-4 space-y-4">
          <div className="relative mx-auto w-full max-w-sm">
            <svg viewBox="0 0 120 100" className="w-full h-48 text-slate-600 dark:text-slate-200">
              <line x1={10} y1={30} x2={25} y2={30} stroke="currentColor" strokeWidth={3} className={inputA ? 'stroke-emerald-500' : undefined} />
              <line x1={10} y1={70} x2={25} y2={70} stroke="currentColor" strokeWidth={3} className={gateId === 'not' ? 'opacity-30' : inputB ? 'stroke-emerald-500' : undefined} />
              <g className="fill-white dark:fill-slate-900 stroke-current" strokeWidth={3}>
                {drawSymbol(gateId)}
              </g>
              <line x1={70} y1={50} x2={105} y2={50} stroke="currentColor" strokeWidth={3} className={output ? 'stroke-emerald-500' : undefined} />
              <circle cx={105} cy={50} r={4} className={output ? 'fill-emerald-500' : 'fill-slate-400'} />

              <text x={12} y={22} className="fill-current text-[8px]">A</text>
              {gateId !== 'not' && <text x={12} y={82} className="fill-current text-[8px]">B</text>}
              <text x={108} y={42} className="fill-current text-[8px]">OUT</text>
            </svg>
          </div>

          <table className="w-full text-xs border border-slate-200 dark:border-slate-800 rounded-lg overflow-hidden">
            <thead className="bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300">
              <tr>
                <th className="px-2 py-1 text-left">A</th>
                {gateId !== 'not' && <th className="px-2 py-1 text-left">B</th>}
                <th className="px-2 py-1 text-left">OUT</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((row, idx) => (
                <tr key={idx} className={row.A === inputA && (gateId === 'not' || row.B === inputB) ? 'bg-emerald-50 dark:bg-emerald-900/30' : undefined}>
                  <td className="px-2 py-1 border-t border-slate-200 dark:border-slate-800">{row.A}</td>
                  {gateId !== 'not' && <td className="px-2 py-1 border-t border-slate-200 dark:border-slate-800">{row.B}</td>}
                  <td className="px-2 py-1 border-t border-slate-200 dark:border-slate-800 font-semibold">{row.out}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}
