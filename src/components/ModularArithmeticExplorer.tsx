"use client"

import { useEffect, useMemo, useState } from "react"

type Preset = {
  id: string
  label: string
  modulus: number
  a: number
  b: number
  exponent: number
}

const presets: Preset[] = [
  { id: "horloge", label: "Horloge (mod 12)", modulus: 12, a: 5, b: 8, exponent: 3 },
  { id: "alphabet", label: "Alphabet (mod 26)", modulus: 26, a: 3, b: 19, exponent: 7 },
  { id: "crypto", label: "Crypto (mod 17)", modulus: 17, a: 5, b: 11, exponent: 5 },
]

function euclid(a: number, b: number): [number, number, number] {
  if (b === 0) {
    return [a, 1, 0]
  }
  const [d, x1, y1] = euclid(b, a % b)
  return [d, y1, x1 - Math.floor(a / b) * y1]
}

function gcd(a: number, b: number) {
  let x = Math.abs(a)
  let y = Math.abs(b)
  while (y !== 0) {
    const temp = y
    y = x % y
    x = temp
  }
  return x
}

function modInverse(value: number, modulus: number): number | null {
  const [gcdValue, x] = euclid(value, modulus)
  if (gcdValue !== 1) return null
  return normalize(x, modulus)
}

function powMod(base: number, exponent: number, modulus: number) {
  let result = 1
  let b = base % modulus
  let e = exponent
  while (e > 0) {
    if (e & 1) {
      result = (result * b) % modulus
    }
    b = (b * b) % modulus
    e >>= 1
  }
  return result
}

function normalize(value: number, modulus: number) {
  return ((value % modulus) + modulus) % modulus
}

const maxModulus = 26

export function ModularArithmeticExplorer() {
  const [modulus, setModulus] = useState(12)
  const [a, setA] = useState(5)
  const [b, setB] = useState(8)
  const [exponent, setExponent] = useState(3)

  useEffect(() => {
    setA((value) => normalize(value, modulus))
    setB((value) => normalize(value, modulus))
    setExponent((value) => Math.max(1, Math.min(12, value)))
  }, [modulus])

  const residueA = useMemo(() => normalize(a, modulus), [a, modulus])
  const residueB = useMemo(() => normalize(b, modulus), [b, modulus])
  const sum = useMemo(() => normalize(residueA + residueB, modulus), [residueA, residueB, modulus])
  const diff = useMemo(() => normalize(residueA - residueB, modulus), [residueA, residueB, modulus])
  const product = useMemo(() => normalize(residueA * residueB, modulus), [residueA, residueB, modulus])
  const power = useMemo(() => powMod(residueA, exponent, modulus), [residueA, exponent, modulus])
  const gcdValue = useMemo(() => gcd(residueA, modulus), [residueA, modulus])
  const inverse = useMemo(() => (gcdValue === 1 ? modInverse(residueA, modulus) : null), [gcdValue, residueA, modulus])

  const classesA = useMemo(
    () => Array.from({ length: 5 }, (_, i) => residueA + (i - 2) * modulus),
    [residueA, modulus]
  )
  const residues = useMemo(() => Array.from({ length: modulus }, (_, i) => i), [modulus])

  const highlighted = useMemo(() => {
    return {
      [residueA]: "bg-emerald-500", // a
      [residueB]: "bg-sky-500",
      [sum]: "bg-amber-500",
      [product]: "bg-violet-500",
      [power]: "bg-rose-500",
    } as Record<number, string>
  }, [residueA, residueB, sum, product, power])

  return (
    <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white/95 dark:bg-slate-950/50 p-5 space-y-6 shadow-sm">
      <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
        <div className="space-y-1.5">
          <h3 className="text-lg font-semibold text-slate-900 dark:text-slate-100">Explorer l’arithmétique modulaire</h3>
          <p className="text-sm text-slate-600 dark:text-slate-300 max-w-2xl">
            Choisissez un module et manipulez les résidus. Visualisez les classes d’équivalence et l’effet des opérations (addition, multiplication, puissances, inverse).
          </p>
        </div>
        <div className="flex w-full flex-wrap gap-2 sm:justify-end">
          {presets.map((preset) => (
            <button
              key={preset.id}
              onClick={() => {
                setModulus(preset.modulus)
                setA(preset.a)
                setB(preset.b)
                setExponent(preset.exponent)
              }}
              className="rounded-full border border-slate-200 dark:border-slate-700 bg-white/80 dark:bg-slate-950/40 px-3 py-1 text-xs font-medium text-slate-600 dark:text-slate-200 shadow-sm hover:border-emerald-400/70 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500"
            >
              {preset.label}
            </button>
          ))}
        </div>
      </div>

      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        <SliderCard label="Module" value={modulus} onChange={setModulus} min={3} max={maxModulus} />
        <SliderCard label="a" value={residueA} onChange={setA} min={0} max={modulus - 1} />
        <SliderCard label="b" value={residueB} onChange={setB} min={0} max={modulus - 1} />
        <SliderCard label="Puissance de a" value={exponent} onChange={setExponent} min={1} max={12} />
      </div>

      <div className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_320px]">
        <div className="space-y-4">
          <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white/90 dark:bg-slate-950/40 p-4 shadow-sm space-y-3">
            <h4 className="text-sm font-semibold text-slate-800 dark:text-slate-200">Résultats</h4>
            <dl className="grid gap-3 text-sm sm:grid-cols-2">
              <ResultRow label="a + b" value={`${residueA} + ${residueB} ≡ ${sum} (mod ${modulus})`} color="text-amber-600" />
              <ResultRow label="a − b" value={`${residueA} − ${residueB} ≡ ${diff} (mod ${modulus})`} color="text-sky-600" />
              <ResultRow label="a × b" value={`${residueA} × ${residueB} ≡ ${product} (mod ${modulus})`} color="text-violet-600" />
              <ResultRow label={`a^${exponent}`} value={`${residueA}^${exponent} ≡ ${power} (mod ${modulus})`} color="text-rose-600" />
              <ResultRow
                label="pgcd(a, n)"
                value={`pgcd(${residueA}, ${modulus}) = ${gcdValue}`}
                color={gcdValue === 1 ? "text-emerald-600" : "text-amber-600"}
              />
              <ResultRow
                label="Inverse de a"
                value={inverse != null ? `${residueA}⁻¹ ≡ ${inverse} (mod ${modulus})` : "Pas d’inverse (non coprimes)"}
                color={inverse != null ? "text-emerald-600" : "text-rose-600"}
              />
            </dl>
          </div>

          <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/60 dark:bg-slate-900/60 p-4 shadow-sm space-y-3">
            <h4 className="text-sm font-semibold text-slate-800 dark:text-slate-200">Classes d’équivalence de a</h4>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Tous ces entiers sont congrus entre eux modulo {modulus}. Ils appartiennent à la même classe [ {residueA} ].
            </p>
            <div className="flex flex-wrap gap-2 text-xs">
              {classesA.map((value, index) => (
                <span
                  key={`${value}-${index}`}
                  className="rounded-full bg-emerald-500/10 px-3 py-1 font-medium text-emerald-700 dark:text-emerald-300"
                >
                  {value}
                </span>
              ))}
            </div>
          </div>
        </div>

        <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white/90 dark:bg-slate-950/40 p-4 shadow-sm space-y-4">
          <h4 className="text-sm font-semibold text-slate-800 dark:text-slate-200">Cercle des résidus</h4>
          <svg viewBox="0 0 260 260" className="w-full">
            {residues.map((value, index) => {
              const angle = (2 * Math.PI * index) / residues.length - Math.PI / 2
              const radius = 100
              const cx = 130 + radius * Math.cos(angle)
              const cy = 130 + radius * Math.sin(angle)
              const color = highlighted[value]
              return (
                <g key={value} transform={`translate(${cx}, ${cy})`}>
                  <circle
                    r={12}
                    className={color ? `${color} shadow` : "fill-slate-200 dark:fill-slate-700"}
                  />
                  <text
                    textAnchor="middle"
                    dominantBaseline="central"
                    className={`text-[11px] font-semibold ${color ? "fill-white" : "fill-slate-700 dark:fill-slate-200"}`}
                  >
                    {value}
                  </text>
                </g>
              )
            })}
          </svg>
          <div className="flex flex-wrap gap-2 text-xs text-slate-600 dark:text-slate-300">
            <Legend color="bg-emerald-500" label="a" />
            <Legend color="bg-sky-500" label="b" />
            <Legend color="bg-amber-500" label="a + b" />
            <Legend color="bg-violet-500" label="a × b" />
            <Legend color="bg-rose-500" label={`a^${exponent}`} />
          </div>
        </div>
      </div>
    </div>
  )
}

type SliderCardProps = {
  label: string
  value: number
  onChange: (value: number) => void
  min: number
  max: number
}

function SliderCard({ label, value, onChange, min, max }: SliderCardProps) {
  return (
    <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white/90 dark:bg-slate-950/50 p-4 shadow-sm space-y-3">
      <div className="flex items-center justify-between">
        <p className="text-xs font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">{label}</p>
        <span className="text-lg font-semibold text-slate-800 dark:text-slate-100">{value}</span>
      </div>
      <input
        type="range"
        min={min}
        max={max}
        value={value}
        onChange={(event) => onChange(Number(event.target.value))}
        className="w-full accent-emerald-500"
      />
    </div>
  )
}

type ResultRowProps = {
  label: string
  value: string
  color: string
}

function ResultRow({ label, value, color }: ResultRowProps) {
  return (
    <div className="space-y-1">
      <dt className={`text-xs font-semibold uppercase tracking-wide ${color}`}>{label}</dt>
      <dd className="rounded-lg bg-slate-100/80 dark:bg-slate-900/60 px-3 py-2 text-xs text-slate-700 dark:text-slate-200">
        {value}
      </dd>
    </div>
  )
}

type LegendProps = {
  color: string
  label: string
}

function Legend({ color, label }: LegendProps) {
  return (
    <span className="flex items-center gap-2">
      <span className={`h-3 w-3 rounded-full ${color}`} aria-hidden />
      <span>{label}</span>
    </span>
  )
}
