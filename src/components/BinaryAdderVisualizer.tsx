"use client"

import React, { useMemo, useState } from "react"
import { Card, CardContent } from "./ui/card"
import { Button } from "./ui/button"

function sanitizeBin(s: string) {
  return s.replace(/[^01]/g, "")
}
function padLeft(s: string, len: number) {
  return s.padStart(len, "0")
}
function toGroups(bits: string, group = 4) {
  const g: string[] = []
  for (let i = bits.length; i > 0; i -= group) {
    g.unshift(bits.slice(Math.max(0, i - group), i))
  }
  return g.join(" ")
}

export function BinaryAdderVisualizer() {
  const [aStr, setAStr] = useState("1011") // 11
  const [bStr, setBStr] = useState("0110") // 6
  const [step, setStep] = useState<number>(4)

  const { a, b, n, sumBits, carryBits, result, decA, decB, decR } = useMemo(() => {
    const A = sanitizeBin(aStr) || "0"
    const B = sanitizeBin(bStr) || "0"
    const n = Math.max(A.length, B.length)
    const a = padLeft(A, n)
    const b = padLeft(B, n)

    const sum: number[] = Array(n).fill(0)
    const carry: number[] = Array(n + 1).fill(0) // carry[i] = carry into column i (LSB=last index)
    // Work from right to left: index from 0..n-1 left-to-right for rendering convenience
    // We'll map column k (0 left .. n-1 right). Internal compute uses i from right.
    for (let i = n - 1; i >= 0; i--) {
      const ai = a[i] === "1" ? 1 : 0
      const bi = b[i] === "1" ? 1 : 0
      const ci = carry[i + 1] // carry into this column from right neighbor
      const s = ai ^ bi ^ ci
      const cOut = (ai & bi) | (ci & (ai ^ bi))
      sum[i] = s
      carry[i] = cOut
    }
    const result = (carry[0] ? "1" : "") + sum.join("")
    const dec = (bits: string) => parseInt(bits || "0", 2)
    return { a, b, n, sumBits: sum, carryBits: carry, result, decA: dec(a), decB: dec(b), decR: dec(result) }
  }, [aStr, bStr])

  // slider step: number of columns computed (0..n). Visual columns are left..right, computation is right..left
  const maxStep = n
  const clampedStep = Math.max(0, Math.min(step, maxStep))

  function columnComputed(i: number) {
    // i is 0..n-1 left..right; computed if from right there are <= clampedStep columns
    // columns computed are rightmost clampedStep columns: indices n - clampedStep .. n-1
    return i >= n - clampedStep
  }

  function reset() {
    setAStr("1011")
    setBStr("0110")
    setStep(4)
  }

  const aGroups = toGroups(a)
  const bGroups = toGroups(b)
  const rGroups = toGroups(result)

  return (
    <Card className="p-0">
      <CardContent className="p-4 sm:p-6 space-y-4">
        <div className="flex flex-col gap-2">
          <div className="text-sm font-semibold">Addition binaire (avec retenues)</div>
          <div className="grid sm:grid-cols-3 gap-3">
            <div>
              <label className="text-xs text-slate-600 dark:text-slate-300">A (binaire)</label>
              <input
                value={aStr}
                onChange={(e) => setAStr(sanitizeBin(e.target.value))}
                className="mt-1 w-full rounded border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 p-2 text-sm font-mono"
                placeholder="ex: 1011"
              />
              <div className="mt-1 text-xs text-slate-600 dark:text-slate-300">= {decA} (décimal)</div>
            </div>
            <div>
              <label className="text-xs text-slate-600 dark:text-slate-300">B (binaire)</label>
              <input
                value={bStr}
                onChange={(e) => setBStr(sanitizeBin(e.target.value))}
                className="mt-1 w-full rounded border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 p-2 text-sm font-mono"
                placeholder="ex: 0110"
              />
              <div className="mt-1 text-xs text-slate-600 dark:text-slate-300">= {decB} (décimal)</div>
            </div>
            <div className="flex items-end">
              <Button type="button" variant="secondary" onClick={reset} className="w-full">Réinitialiser</Button>
            </div>
          </div>
        </div>

        <div className="border-t border-slate-200 dark:border-slate-700 pt-4">
          <div className="flex items-center justify-between gap-3 mb-2">
            <div className="text-sm font-semibold">Pas à pas (colonnes calculées depuis la droite)</div>
            <div className="flex items-center gap-2">
              <input
                type="range"
                min={0}
                max={maxStep}
                value={clampedStep}
                onChange={(e) => setStep(Number(e.target.value))}
              />
              <span className="text-xs text-slate-600 dark:text-slate-300">{clampedStep}/{maxStep}</span>
            </div>
          </div>

          <div className="overflow-x-auto">
            <div className="inline-block rounded border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/40 p-3">
              {/* Carry row */}
              <div className="flex items-center gap-1 justify-end mb-1">
                <span className="text-[11px] text-slate-500 dark:text-slate-400 pr-2">retenue</span>
                {/* carryBits has length n+1; show c0 then over columns */}
                {Array.from({ length: n + 1 }).map((_, i) => {
                  const highlight = i < n ? columnComputed(i) : clampedStep === maxStep // c0 highlight only when all done
                  const val = carryBits[i]
                  return (
                    <span
                      key={i}
                      className={`px-1.5 py-0.5 rounded font-mono text-[11px] border ${highlight ? "bg-amber-50 dark:bg-amber-900/20 border-amber-300 dark:border-amber-700" : "bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-700"}`}
                      title={i === 0 ? "carry out (c0)" : `carry dans la colonne ${n - i} (depuis la droite)`}
                    >
                      {val}
                    </span>
                  )
                })}
              </div>

              {/* A row */}
              <div className="flex items-center gap-1 justify-end">
                <span className="text-[11px] text-slate-500 dark:text-slate-400 pr-2">A</span>
                {Array.from({ length: n }).map((_, i) => {
                  const bit = a[i]
                  const highlight = columnComputed(i)
                  return (
                    <span key={i} className={`px-2 py-0.5 rounded font-mono text-sm border ${highlight ? "bg-emerald-50 dark:bg-emerald-900/20 border-emerald-300 dark:border-emerald-700" : "bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-700"}`}>
                      {bit}
                    </span>
                  )
                })}
              </div>

              {/* B row */}
              <div className="flex items-center gap-1 justify-end">
                <span className="text-[11px] text-slate-500 dark:text-slate-400 pr-2">B</span>
                {Array.from({ length: n }).map((_, i) => {
                  const bit = b[i]
                  const highlight = columnComputed(i)
                  return (
                    <span key={i} className={`px-2 py-0.5 rounded font-mono text-sm border ${highlight ? "bg-emerald-50 dark:bg-emerald-900/20 border-emerald-300 dark:border-emerald-700" : "bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-700"}`}>
                      {bit}
                    </span>
                  )
                })}
              </div>

              {/* Separator */}
              <div className="my-1 h-px bg-slate-200 dark:bg-slate-700" />

              {/* Sum row with leading carry */}
              <div className="flex items-center gap-1 justify-end">
                <span className="text-[11px] text-slate-500 dark:text-slate-400 pr-2">A+B</span>
                {/* leading carry */}
                <span className={`px-2 py-0.5 rounded font-mono text-sm border ${clampedStep === maxStep && carryBits[0] ? "bg-amber-50 dark:bg-amber-900/20 border-amber-300 dark:border-amber-700" : "bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-700"}`}>
                  {carryBits[0]}
                </span>
                {Array.from({ length: n }).map((_, i) => {
                  const highlight = columnComputed(i)
                  const bit = sumBits[i]
                  // Before computed, show · placeholder
                  return (
                    <span key={i} className={`px-2 py-0.5 rounded font-mono text-sm border ${highlight ? "bg-violet-50 dark:bg-violet-900/20 border-violet-300 dark:border-violet-700" : "bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-700 text-slate-400"}`}>
                      {highlight ? bit : "·"}
                    </span>
                  )
                })}
              </div>
            </div>
          </div>

          <div className="mt-3 grid sm:grid-cols-3 gap-3">
            <div className="text-xs text-slate-700 dark:text-slate-300">
              A = <span className="font-mono">{toGroups(a)}</span> = {decA}
            </div>
            <div className="text-xs text-slate-700 dark:text-slate-300">
              B = <span className="font-mono">{toGroups(b)}</span> = {decB}
            </div>
            <div className="text-xs text-slate-700 dark:text-slate-300">
              A+B = <span className="font-mono">{toGroups(result)}</span> = {decR}
            </div>
          </div>
        </div>

        <div className="text-xs text-slate-600 dark:text-slate-300">
          Rappels: sᵢ = aᵢ ⊕ bᵢ ⊕ cᵢ ; cᵢ₋₁ = (aᵢ ∧ bᵢ) ∨ (cᵢ ∧ (aᵢ ⊕ bᵢ)). Le curseur calcule depuis la droite (bits de poids faible) vers la gauche.
        </div>
      </CardContent>
    </Card>
  )
}
