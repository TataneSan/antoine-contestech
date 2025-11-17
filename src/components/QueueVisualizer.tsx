"use client"
import { useState } from 'react'

type QueueStep = {
  queue: any[]
  operation: 'enqueue' | 'dequeue' | 'init'
  value?: any
  message: string
}

export function QueueVisualizer({ initialValue = [] }: { initialValue?: any[] }) {
  const [steps, setSteps] = useState<QueueStep[]>([
    { 
      queue: [...initialValue], 
      operation: 'init', 
      message: `File initialisée avec ${initialValue.length} éléments` 
    }
  ])
  const [currentStep, setCurrentStep] = useState(0)
  const [inputValue, setInputValue] = useState('')

  const step = steps[currentStep]

  const enqueue = () => {
    if (inputValue.trim() === '') return
    
    const newQueue = [...step.queue, inputValue]
    const newStep: QueueStep = {
      queue: newQueue,
      operation: 'enqueue',
      value: inputValue,
      message: `Ajout de "${inputValue}" à l'arrière de la file`
    }
    
    setSteps([...steps, newStep])
    setCurrentStep(steps.length)
    setInputValue('')
  }

  const dequeue = () => {
    if (step.queue.length === 0) return
    
    const dequeuedValue = step.queue[0]
    const newQueue = step.queue.slice(1)
    const newStep: QueueStep = {
      queue: newQueue,
      operation: 'dequeue',
      value: dequeuedValue,
      message: `Retrait de "${dequeuedValue}" de l'avant de la file`
    }
    
    setSteps([...steps, newStep])
    setCurrentStep(steps.length)
  }

  const goToPrev = () => {
    setCurrentStep(Math.max(0, currentStep - 1))
  }
  
  const goToNext = () => {
    setCurrentStep(Math.min(steps.length - 1, currentStep + 1))
  }

  return (
    <div className="space-y-4 p-4 bg-white dark:bg-slate-800 rounded-lg border border-slate-200 dark:border-slate-700 shadow-sm">
      <div className="min-h-[250px] flex flex-col">
        <div className="flex-1 flex flex-col items-center justify-end mb-6">
          {/* Visualisation de la file */}
          <div className="flex items-center">
            {step.queue.map((value, index) => {
              const isFront = index === 0
              const isRear = index === step.queue.length - 1
              const isOperation = 
                (step.operation === 'enqueue' && isRear) ||
                (step.operation === 'dequeue' && index === 0)
              
              return (
                <div 
                  key={index}
                  className={`
                    w-12 h-12 flex items-center justify-center font-bold text-sm
                    border border-slate-300 dark:border-slate-600
                    transition-all duration-500 ease-in-out
                    ${isFront 
                      ? 'bg-green-500 text-white -translate-y-1 shadow-lg' 
                      : isRear
                      ? 'bg-purple-500 text-white -translate-y-1 shadow-lg'
                      : 'bg-slate-100 dark:bg-slate-700 text-slate-800 dark:text-slate-200'
                    }
                    ${index > 0 ? '-ml-2' : ''}
                    ${isOperation ? 'animate-bounce' : ''}
                    rounded-md
                  `}
                >
                  {value}
                </div>
              )
            })}
          </div>
          
          {/* Indicateurs avant/arrière */}
          {step.queue.length > 0 && (
            <div className="flex justify-between w-full max-w-xs mt-2">
              <div className="text-xs text-green-500 dark:text-green-400">Avant</div>
              <div className="text-xs text-purple-500 dark:text-purple-400">Arrière</div>
            </div>
          )}
        </div>
        
        {/* Message d'opération */}
        <div className="p-3 bg-blue-50 dark:bg-blue-900/30 text-blue-800 dark:text-blue-200 rounded-lg text-center mb-4">
          {step.message}
        </div>
        
        {/* Contrôles */}
        <div className="space-y-3">
          <div className="flex gap-2">
            <input
              type="text"
              value={inputValue}
              onChange={(e) => setInputValue(e.target.value)}
              placeholder="Valeur à ajouter"
              className="flex-1 px-3 py-2 border border-slate-300 dark:border-slate-600 rounded-md bg-white dark:bg-slate-700 text-slate-900 dark:text-slate-100"
              onKeyPress={(e) => e.key === 'Enter' && enqueue()}
            />
            <button
              className="px-4 py-2 bg-green-500 hover:bg-green-600 text-white rounded-md transition-colors disabled:opacity-50"
              onClick={enqueue}
              disabled={inputValue.trim() === ''}
            >
              Enqueue
            </button>
          </div>
          
          <div className="flex gap-3 items-center justify-center">
            <button 
              className="px-3 py-2 bg-slate-100 dark:bg-slate-700 hover:bg-slate-200 dark:hover:bg-slate-600 rounded-md transition-colors disabled:opacity-50 flex items-center gap-2"
              onClick={goToPrev}
              disabled={currentStep === 0}
            >
              ← Précédent
            </button>
            
            <button 
              className="px-3 py-2 bg-red-500 hover:bg-red-600 text-white rounded-md transition-colors disabled:opacity-50"
              onClick={dequeue}
              disabled={step.queue.length === 0}
            >
              Dequeue
            </button>
            
            <button 
              className="px-3 py-2 bg-slate-100 dark:bg-slate-700 hover:bg-slate-200 dark:hover:bg-slate-600 rounded-md transition-colors disabled:opacity-50 flex items-center gap-2"
              onClick={goToNext}
              disabled={currentStep === steps.length - 1}
            >
              Suivant →
            </button>
          </div>
          
          <div className="text-center text-sm text-slate-600 dark:text-slate-400">
            Étape {currentStep + 1} / {steps.length} | Taille: {step.queue.length}
          </div>
        </div>
      </div>
    </div>
  )
}