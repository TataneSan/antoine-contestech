"use client"
import React, { useMemo, useState } from 'react'

function backoff(attempt: number, base = 200, factor = 2, jitter = 0.25) {
  const d = base * Math.pow(factor, attempt)
  const j = d * jitter * (Math.random() - 0.5) * 2
  return Math.max(0, Math.round(d + j))
}

export function RetryVisualizer() {
  const [attempts, setAttempts] = useState<number[]>([])
  const [running, setRunning] = useState(false)
  const plan = useMemo(() => attempts.map((_, i) => backoff(i)), [attempts])
  async function run() {
    if (running) return
    setRunning(true)
    const max = 5
    const next: number[] = []
    for (let i = 0; i < max; i++) {
      next.push(1)
      setAttempts([...next])
      await new Promise(r => setTimeout(r, 200))
    }
    setRunning(false)
  }
  return (
    <div className="w-full max-w-xl space-y-2">
      <div className="flex items-center gap-2">
        <button onClick={run} disabled={running} className="px-3 py-1 text-sm rounded bg-sky-600 text-white disabled:opacity-50">Simuler retries</button>
        <div className="text-xs opacity-70">Exponential backoff avec jitter</div>
      </div>
      <div className="space-y-1">
        {plan.map((ms, i) => (
          <div key={i} className="text-xs flex items-center gap-2">
            <div className="w-14">Tentative {i+1}</div>
            <div className="flex-1 h-2 bg-slate-200 dark:bg-slate-800 rounded overflow-hidden">
              <div className="h-2 bg-sky-500" style={{ width: Math.min(100, ms/2000*100)+'%' }} />
            </div>
            <div className="w-16 text-right">{ms} ms</div>
          </div>
        ))}
      </div>
    </div>
  )
}

export default RetryVisualizer
