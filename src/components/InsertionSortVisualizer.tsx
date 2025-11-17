"use client"
import { useState, useEffect } from 'react'

export function InsertionSortVisualizer({ array }: { array: number[] }) {
  const [steps, setSteps] = useState<{ array: number[], sortedIndices: number[], comparingIndices: number[], insertingIndex: number | null }[]>([])
  const [currentStep, setCurrentStep] = useState(0)
  const [isPlaying, setIsPlaying] = useState(false)
  const [speed, setSpeed] = useState(1000) // ms between steps

  // Générer les étapes du tri par insertion
  useEffect(() => {
    const generateSteps = () => {
      const stepsArray = []
      const arr = [...array]
      stepsArray.push({
        array: [...arr],
        sortedIndices: [0],
        comparingIndices: [],
        insertingIndex: null
      })

      for (let i = 1; i < arr.length; i++) {
        const key = arr[i]
        let j = i - 1

        // Marquer l'élément en cours comme étant inséré
        stepsArray.push({
          array: [...arr],
          sortedIndices: Array.from({ length: i }, (_, idx) => idx),
          comparingIndices: [i],
          insertingIndex: i
        })

        // Comparer et déplacer les éléments
        while (j >= 0 && arr[j] > key) {
          // Marquer les éléments en comparaison
          stepsArray.push({
            array: [...arr],
            sortedIndices: Array.from({ length: i }, (_, idx) => idx).filter(idx => idx !== j && idx !== j + 1),
            comparingIndices: [j, j + 1],
            insertingIndex: i
          })

          arr[j + 1] = arr[j]
          
          // Montrer le déplacement
          stepsArray.push({
            array: [...arr],
            sortedIndices: Array.from({ length: i }, (_, idx) => idx).filter(idx => idx !== j),
            comparingIndices: [j],
            insertingIndex: j
          })
          
          j--
        }
        
        arr[j + 1] = key
        
        // Montrer l'insertion finale
        stepsArray.push({
          array: [...arr],
          sortedIndices: Array.from({ length: i + 1 }, (_, idx) => idx),
          comparingIndices: [],
          insertingIndex: null
        })
      }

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
      <div className="min-h-[150px] flex flex-col items-center justify-center">
        <div className="flex gap-1 flex-wrap justify-center mb-6">
          {step.array.map((value, index) => {
            const isSorted = step.sortedIndices.includes(index)
            const isComparing = step.comparingIndices.includes(index)
            const isInserting = step.insertingIndex === index
            
            let bgColor = 'bg-slate-100 dark:bg-slate-700'
            if (isInserting) bgColor = 'bg-blue-500 text-white'
            else if (isComparing) bgColor = 'bg-yellow-500 text-white'
            else if (isSorted) bgColor = 'bg-green-500 text-white'
            
            return (
              <div 
                key={index}
                className={`
                  w-12 h-12 rounded-md flex items-center justify-center font-bold text-sm
                  transition-all duration-300 ease-in-out
                  ${bgColor}
                  ${isInserting || isComparing ? 'scale-110 shadow-lg' : ''}
                `}
              >
                {value}
              </div>
            )
          })}
        </div>
        
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3 text-sm">
          <div className="flex items-center gap-2">
            <div className="w-4 h-4 bg-slate-100 dark:bg-slate-700 rounded"></div>
            <span>Non trié</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-4 h-4 bg-green-500 rounded"></div>
            <span>Trié</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-4 h-4 bg-yellow-500 rounded"></div>
            <span>Comparaison</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-4 h-4 bg-blue-500 rounded"></div>
            <span>Insertion</span>
          </div>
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