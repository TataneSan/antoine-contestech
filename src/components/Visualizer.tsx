"use client"
import { useState, useEffect } from 'react'

export function ArrayVisualizer({ steps }: { steps: number[][] }) {
  const [i, setI] = useState(0)
  const [direction, setDirection] = useState(0) // -1 for prev, 1 for next
  const step = steps[i] || []
  
  // Find changed elements between steps
  const getChangedIndices = (current: number[], previous: number[]): number[] => {
    if (!previous) return []
    return current.map((val, idx) => val !== previous[idx] ? idx : -1).filter(idx => idx !== -1)
  }
  
  const prevStep = i > 0 ? steps[i - 1] : null
  const changedIndices = prevStep ? getChangedIndices(step, prevStep) : []

  useEffect(() => {
    if (direction !== 0) {
      const timer = setTimeout(() => setDirection(0), 300)
      return () => clearTimeout(timer)
    }
  }, [direction])

  const goToPrev = () => {
    setDirection(-1)
    setI(Math.max(0, i - 1))
  }
  
  const goToNext = () => {
    setDirection(1)
    setI(Math.min(steps.length - 1, i + 1))
  }

  return (
    <div className="space-y-4 p-4 bg-white dark:bg-slate-800 rounded-lg border border-slate-200 dark:border-slate-700 shadow-sm">
      <div className="flex gap-1 flex-wrap justify-center">
        {step.map((v, idx) => {
          const isChanged = changedIndices.includes(idx)
          return (
            <div 
              key={idx} 
              className={`
                px-3 py-2 rounded-md text-sm font-medium transition-all duration-300 ease-in-out
                ${isChanged 
                  ? (direction === 1 
                      ? 'bg-blue-500 text-white scale-110 shadow-md' 
                      : 'bg-yellow-500 text-white scale-110 shadow-md')
                  : 'bg-slate-100 dark:bg-slate-700 text-slate-800 dark:text-slate-200'
                }
                ${direction === -1 && isChanged ? 'animate-pulse' : ''}
              `}
            >
              {v}
            </div>
          )
        })}
      </div>
      <div className="flex gap-3 items-center justify-center">
        <button 
          className="px-3 py-2 bg-slate-100 dark:bg-slate-700 hover:bg-slate-200 dark:hover:bg-slate-600 rounded-md transition-colors disabled:opacity-50"
          onClick={goToPrev}
          disabled={i === 0}
        >
          ← Précédent
        </button>
        <span className="text-sm text-slate-600 dark:text-slate-400">
          Étape {i + 1} / {steps.length}
        </span>
        <button 
          className="px-3 py-2 bg-slate-100 dark:bg-slate-700 hover:bg-slate-200 dark:hover:bg-slate-600 rounded-md transition-colors disabled:opacity-50"
          onClick={goToNext}
          disabled={i === steps.length - 1}
        >
          Suivant →
        </button>
      </div>
    </div>
  )
}

