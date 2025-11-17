"use client"
import { useMemo, useState } from 'react'

type ActName = 'sigmoid' | 'relu' | 'tanh' | 'linear'

function sigmoid(x: number) { return 1 / (1 + Math.exp(-x)) }
function relu(x: number) { return Math.max(0, x) }
function tanhFn(x: number) { return Math.tanh(x) }
function linear(x: number) { return x }

function act(name: ActName, x: number) {
  switch (name) {
    case 'sigmoid': return sigmoid(x)
    case 'relu': return relu(x)
    case 'tanh': return tanhFn(x)
    default: return linear(x)
  }
}

export function SingleNeuronDemo() {
  const [x1, setX1] = useState(0.5)
  const [x2, setX2] = useState(0.3)
  const [w1, setW1] = useState(0.8)
  const [w2, setW2] = useState(-0.4)
  const [b, setB] = useState(0.1)
  const [af, setAf] = useState<ActName>('sigmoid')

  const z = useMemo(() => w1 * x1 + w2 * x2 + b, [w1, x1, w2, x2, b])
  const a = useMemo(() => act(af, z), [af, z])

  const weightStroke = (w: number) => {
    const norm = Math.min(1, Math.abs(w) / 2)
    const width = 1 + 3 * norm
    const color = w >= 0 ? `rgba(59,130,246,${0.25 + 0.6 * norm})` : `rgba(239,68,68,${0.25 + 0.6 * norm})`
    return { width, color }
  }

  const w1Style = weightStroke(w1)
  const w2Style = weightStroke(w2)

  return (
    <div className="mt-4 mb-6 space-y-4 w-full">
      <div className="p-4 bg-white dark:bg-slate-800 rounded-lg border border-slate-200 dark:border-slate-700 shadow-sm w-full overflow-hidden">
        <div className="flex flex-col md:flex-row gap-4">
          {/* Schéma */}
          <div className="flex-1 min-w-0">
            <svg viewBox="0 0 520 200" className="w-full h-[220px]">
              {/* Inputs */}
              <circle cx="80" cy="70" r="22" fill="#1f2937" />
              <circle cx="80" cy="140" r="22" fill="#1f2937" />
              <text x="80" y="75" textAnchor="middle" fontFamily="ui-monospace,monospace" fontSize="11" fill="#fff">x1</text>
              <text x="80" y="145" textAnchor="middle" fontFamily="ui-monospace,monospace" fontSize="11" fill="#fff">x2</text>

              {/* Neurone */}
              <circle cx="300" cy="105" r="28" fill="#2563eb22" stroke="#1e293b" strokeWidth="2" />
              <text x="300" y="110" textAnchor="middle" fontFamily="ui-monospace,monospace" fontSize="12" fill="#0f172a">σ</text>

              {/* Connexions */}
              <defs>
                <marker id="arrow" markerWidth="6" markerHeight="6" refX="5" refY="3" orient="auto">
                  <polygon points="0 0, 6 3, 0 6" fill="#64748b" />
                </marker>
              </defs>
              {/* x1 -> neurone */}
              <line x1="102" y1="70" x2="272" y2="100" stroke={w1Style.color} strokeWidth={w1Style.width} markerEnd="url(#arrow)" />
              <text x="188" y="80" textAnchor="middle" fontFamily="ui-monospace,monospace" fontSize="11" fill="#334155">w1={w1.toFixed(2)}</text>
              {/* x2 -> neurone */}
              <line x1="102" y1="140" x2="272" y2="110" stroke={w2Style.color} strokeWidth={w2Style.width} markerEnd="url(#arrow)" />
              <text x="188" y="145" textAnchor="middle" fontFamily="ui-monospace,monospace" fontSize="11" fill="#334155">w2={w2.toFixed(2)}</text>

              {/* Sortie */}
              <line x1="328" y1="105" x2="460" y2="105" stroke="#0ea5e9" strokeWidth="2.5" markerEnd="url(#arrow)" />
              <text x="440" y="98" textAnchor="end" fontFamily="ui-monospace,monospace" fontSize="11" fill="#0f172a">a={a.toFixed(3)}</text>

              {/* Valeurs d'entrée */}
              <text x="80" y="100" textAnchor="middle" fontFamily="ui-monospace,monospace" fontSize="11" fill="#0f172a">{x1.toFixed(2)}</text>
              <text x="80" y="170" textAnchor="middle" fontFamily="ui-monospace,monospace" fontSize="11" fill="#0f172a">{x2.toFixed(2)}</text>
            </svg>

            <div className="mt-2 text-center text-sm text-slate-600 dark:text-slate-400">
              z = w1·x1 + w2·x2 + b = {w1.toFixed(2)}×{x1.toFixed(2)} + {w2.toFixed(2)}×{x2.toFixed(2)} {b>=0?'+':''}{b.toFixed(2)} = <span className="font-mono font-semibold text-slate-800 dark:text-slate-200">{z.toFixed(3)}</span>
              <br />
              a = {af === 'sigmoid' ? 'σ' : af === 'relu' ? 'ReLU' : af === 'tanh' ? 'tanh' : 'id'}(z) = <span className="font-mono font-semibold text-slate-800 dark:text-slate-200">{a.toFixed(3)}</span>
            </div>
          </div>

          {/* Contrôles */}
          <div className="w-full md:w-[360px] space-y-3">
            <div className="grid grid-cols-1 gap-2">
              <label className="text-sm">Fonction d’activation</label>
              <select
                className="px-2 py-2 rounded-md border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-700 text-slate-900 dark:text-slate-100"
                value={af}
                onChange={e => setAf(e.target.value as ActName)}
              >
                <option value="sigmoid">Sigmoïde σ(x)</option>
                <option value="relu">ReLU max(0,x)</option>
                <option value="tanh">tanh(x)</option>
                <option value="linear">Linéaire x</option>
              </select>
            </div>

            <div className="grid grid-cols-3 gap-2 items-center">
              <span className="text-sm text-slate-600 dark:text-slate-300">x1</span>
              <input type="range" min={0} max={1} step={0.01} value={x1} onChange={e => setX1(parseFloat(e.target.value) || 0)} />
              <input type="number" min={0} max={1} step={0.01} value={x1} onChange={e => setX1(Math.max(0, Math.min(1, parseFloat(e.target.value) || 0)))} className="px-2 py-1 border rounded bg-white dark:bg-slate-700 border-slate-300 dark:border-slate-600" />
            </div>

            <div className="grid grid-cols-3 gap-2 items-center">
              <span className="text-sm text-slate-600 dark:text-slate-300">x2</span>
              <input type="range" min={0} max={1} step={0.01} value={x2} onChange={e => setX2(parseFloat(e.target.value) || 0)} />
              <input type="number" min={0} max={1} step={0.01} value={x2} onChange={e => setX2(Math.max(0, Math.min(1, parseFloat(e.target.value) || 0)))} className="px-2 py-1 border rounded bg-white dark:bg-slate-700 border-slate-300 dark:border-slate-600" />
            </div>

            <div className="grid grid-cols-3 gap-2 items-center">
              <span className="text-sm text-slate-600 dark:text-slate-300">w1</span>
              <input type="range" min={-2} max={2} step={0.01} value={w1} onChange={e => setW1(parseFloat(e.target.value) || 0)} />
              <input type="number" min={-2} max={2} step={0.01} value={w1} onChange={e => setW1(Math.max(-2, Math.min(2, parseFloat(e.target.value) || 0)))} className="px-2 py-1 border rounded bg-white dark:bg-slate-700 border-slate-300 dark:border-slate-600" />
            </div>

            <div className="grid grid-cols-3 gap-2 items-center">
              <span className="text-sm text-slate-600 dark:text-slate-300">w2</span>
              <input type="range" min={-2} max={2} step={0.01} value={w2} onChange={e => setW2(parseFloat(e.target.value) || 0)} />
              <input type="number" min={-2} max={2} step={0.01} value={w2} onChange={e => setW2(Math.max(-2, Math.min(2, parseFloat(e.target.value) || 0)))} className="px-2 py-1 border rounded bg-white dark:bg-slate-700 border-slate-300 dark:border-slate-600" />
            </div>

            <div className="grid grid-cols-3 gap-2 items-center">
              <span className="text-sm text-slate-600 dark:text-slate-300">b (biais)</span>
              <input type="range" min={-2} max={2} step={0.01} value={b} onChange={e => setB(parseFloat(e.target.value) || 0)} />
              <input type="number" min={-2} max={2} step={0.01} value={b} onChange={e => setB(Math.max(-2, Math.min(2, parseFloat(e.target.value) || 0)))} className="px-2 py-1 border rounded bg-white dark:bg-slate-700 border-slate-300 dark:border-slate-600" />
            </div>
          </div>
        </div>
      </div>

      <div className="text-xs text-slate-600 dark:text-slate-400">
        Astuce: le code couleur des connexions indique le signe du poids (bleu = positif, rouge = négatif) et l’épaisseur reflète sa magnitude.
      </div>
    </div>
  )
}
