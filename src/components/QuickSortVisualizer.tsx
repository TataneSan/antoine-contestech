"use client"
import { useState, useEffect } from 'react'

export function QuickSortVisualizer({ array }: { array: number[] }) {
  const [steps, setSteps] = useState<{
    array: number[],
    comparingIndices: number[],
    swappingIndices: number[],
    pivotIndex: number | null,
    sortedIndices: number[],
    message: string
  }[]>([])
  const [currentStep, setCurrentStep] = useState(0)
  const [isPlaying, setIsPlaying] = useState(false)
  const [speed, setSpeed] = useState(1000) // ms between steps

  // Générer les étapes du tri rapide
  useEffect(() => {
    const generateSteps = () => {
      const stepsArray = []
      const arr = [...array]
      
      // Initial state
      stepsArray.push({
        array: [...arr],
        comparingIndices: [],
        swappingIndices: [],
        pivotIndex: null,
        sortedIndices: [],
        message: "Début du tri rapide"
      })

      // Implémentation récursive du tri rapide avec suivi des étapes
      const quickSort = (arr: number[], low: number, high: number, depth: string) => {
        if (low < high) {
          // Choisir le dernier élément comme pivot
          const pivotIndex = high
          
          stepsArray.push({
            array: [...arr],
            comparingIndices: [],
            swappingIndices: [],
            pivotIndex: pivotIndex,
            sortedIndices: [],
            message: `${depth}Partitionnement avec pivot ${arr[pivotIndex]} (index ${pivotIndex})`
          })
          
          // Partitionner le tableau
          let i = low - 1
          
          for (let j = low; j < high; j++) {
            stepsArray.push({
              array: [...arr],
              comparingIndices: [j, pivotIndex],
              swappingIndices: [],
              pivotIndex: pivotIndex,
              sortedIndices: [],
              message: `${depth}Comparaison de ${arr[j]} avec pivot ${arr[pivotIndex]}`
            })
            
            if (arr[j] < arr[pivotIndex]) {
              i++
              if (i !== j) {
                // Échanger les éléments
                [arr[i], arr[j]] = [arr[j], arr[i]]
                stepsArray.push({
                  array: [...arr],
                  comparingIndices: [],
                  swappingIndices: [i, j],
                  pivotIndex: pivotIndex,
                  sortedIndices: [],
                  message: `${depth}Échange de ${arr[j]} et ${arr[i]}`
                })
              }
            }
          }
          
          // Placer le pivot à sa position correcte
          const finalPivotIndex = i + 1
          if (finalPivotIndex !== pivotIndex) {
            [arr[finalPivotIndex], arr[pivotIndex]] = [arr[pivotIndex], arr[finalPivotIndex]]
            stepsArray.push({
              array: [...arr],
              comparingIndices: [],
              swappingIndices: [finalPivotIndex, pivotIndex],
              pivotIndex: finalPivotIndex,
              sortedIndices: [],
              message: `${depth}Placement du pivot ${arr[finalPivotIndex]} à sa position finale (index ${finalPivotIndex})`
            })
          } else {
            stepsArray.push({
              array: [...arr],
              comparingIndices: [],
              swappingIndices: [],
              pivotIndex: finalPivotIndex,
              sortedIndices: [],
              message: `${depth}Le pivot ${arr[finalPivotIndex]} est déjà à sa position finale`
            })
          }
          
          // Marquer les éléments triés
          const newSortedIndices = []
          if (low === 0 && high === arr.length - 1) {
            // À la fin du tri complet
            for (let k = 0; k < arr.length; k++) {
              newSortedIndices.push(k)
            }
          }
          
          // Récursion sur les sous-tableaux
          quickSort(arr, low, finalPivotIndex - 1, depth + "-")
          quickSort(arr, finalPivotIndex + 1, high, depth + "-")
        }
      }

      quickSort(arr, 0, arr.length - 1, "")
      
      // Final sorted state
      stepsArray.push({
        array: [...arr],
        comparingIndices: [],
        swappingIndices: [],
        pivotIndex: null,
        sortedIndices: Array.from({ length: arr.length }, (_, i) => i),
        message: "Tableau trié !"
      })

      setSteps(stepsArray)
    }

    generateSteps()
  }, [array])

  // Jouer l'animation automatiquement
  useEffect(() => {
    let interval: NodeJS.Timeout | null = null
    
    if (isPlaying && currentStep < steps.length - 1) {
      interval = setInterval(() => {
        setCurrentStep(prev => Math.min(prev + 1, steps.length - 1))
      }, speed)
    } else if (isPlaying && currentStep >= steps.length - 1) {
      setIsPlaying(false)
    }
    
    return () => {
      if (interval) clearInterval(interval)
    }
  }, [isPlaying, currentStep, steps.length, speed])

  const goToPrev = () => {
    setIsPlaying(false)
    setCurrentStep(Math.max(0, currentStep - 1))
  }
  
  const goToNext = () => {
    setIsPlaying(false)
    setCurrentStep(Math.min(steps.length - 1, currentStep + 1))
  }
  
  const togglePlay = () => {
    if (currentStep >= steps.length - 1) {
      setCurrentStep(0)
    }
    setIsPlaying(!isPlaying)
  }
  
  const reset = () => {
    setIsPlaying(false)
    setCurrentStep(0)
  }

  if (steps.length === 0) return <div>Chargement...</div>
  
  const step = steps[currentStep]

  return (
    <div className="space-y-4 p-4 bg-white dark:bg-slate-800 rounded-lg border border-slate-200 dark:border-slate-700 shadow-sm">
      <div className="min-h-[200px] flex flex-col items-center justify-center">
        <div className="flex gap-1 flex-wrap justify-center mb-6">
          {step.array.map((value, index) => {
            const isComparing = step.comparingIndices.includes(index)
            const isSwapping = step.swappingIndices.includes(index)
            const isPivot = step.pivotIndex === index
            const isSorted = step.sortedIndices.includes(index)
            
            let bgColor = 'bg-slate-100 dark:bg-slate-700'
            if (isSorted) bgColor = 'bg-green-500 text-white'
            else if (isPivot) bgColor = 'bg-red-500 text-white'
            else if (isSwapping) bgColor = 'bg-yellow-500 text-white'
            else if (isComparing) bgColor = 'bg-blue-500 text-white'
            
            return (
              <div 
                key={index}
                className={`
                  w-12 h-12 rounded-md flex items-center justify-center font-bold text-sm
                  transition-all duration-300 ease-in-out
                  ${bgColor}
                  ${isPivot || isSwapping || isComparing ? 'scale-110 shadow-lg' : ''}
                `}
              >
                {value}
              </div>
            )
          })}
        </div>
        
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3 text-sm mb-4">
          <div className="flex items-center gap-2">
            <div className="w-4 h-4 bg-slate-100 dark:bg-slate-700 rounded"></div>
            <span>Normal</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-4 h-4 bg-blue-500 rounded"></div>
            <span>Comparaison</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-4 h-4 bg-yellow-500 rounded"></div>
            <span>Échange</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-4 h-4 bg-red-500 rounded"></div>
            <span>Pivot</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-4 h-4 bg-green-500 rounded"></div>
            <span>Trié</span>
          </div>
        </div>
        
        <div className="p-3 bg-blue-50 dark:bg-blue-900/30 text-blue-800 dark:text-blue-200 rounded-lg text-center max-w-md">
          {step.message}
        </div>
      </div>
      
      <div className="space-y-3">
        <div className="flex gap-3 items-center justify-center flex-wrap">
          <button 
            className="px-3 py-2 bg-slate-100 dark:bg-slate-700 hover:bg-slate-200 dark:hover:bg-slate-600 rounded-md transition-colors disabled:opacity-50 flex items-center gap-2"
            onClick={goToPrev}
            disabled={currentStep === 0}
          >
            ← Précédent
          </button>
          
          <button 
            className="px-4 py-2 bg-blue-500 hover:bg-blue-600 text-white rounded-md transition-colors flex items-center gap-2"
            onClick={togglePlay}
          >
            {isPlaying ? '⏸ Pause' : (currentStep >= steps.length - 1 ? '↻ Recommencer' : '▶ Lecture')}
          </button>
          
          <button 
            className="px-3 py-2 bg-slate-100 dark:bg-slate-700 hover:bg-slate-200 dark:hover:bg-slate-600 rounded-md transition-colors disabled:opacity-50 flex items-center gap-2"
            onClick={goToNext}
            disabled={currentStep === steps.length - 1}
          >
            Suivant →
          </button>
          
          <button 
            className="px-3 py-2 bg-slate-100 dark:bg-slate-700 hover:bg-slate-200 dark:hover:bg-slate-600 rounded-md transition-colors flex items-center gap-2"
            onClick={reset}
          >
            ↻ Reset
          </button>
        </div>
        
        <div className="flex gap-3 items-center justify-center">
          <span className="text-sm text-slate-600 dark:text-slate-400">Vitesse:</span>
          <input 
            type="range" 
            min="100" 
            max="2000" 
            step="100"
            value={speed} 
            onChange={(e) => setSpeed(Number(e.target.value))}
            className="w-32"
          />
          <span className="text-sm text-slate-600 dark:text-slate-400">{2000 - speed + 100}ms</span>
        </div>
        
        <div className="text-center text-sm text-slate-600 dark:text-slate-400">
          Étape {currentStep + 1} / {steps.length}
        </div>
      </div>
    </div>
  )
}