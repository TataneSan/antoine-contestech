"use client"
import { useState, useEffect } from 'react'

type StackStep = {
  stack: any[]
  operation: 'push' | 'pop' | 'init'
  value?: any
  message: string
}

export function StackVisualizer({ initialValue = [] }: { initialValue?: any[] }) {
  const [steps, setSteps] = useState<StackStep[]>([
    { 
      stack: [...initialValue], 
      operation: 'init', 
      message: `Pile initialisée avec ${initialValue.length} éléments` 
    }
  ])
  const [currentStep, setCurrentStep] = useState(0)
  const [inputValue, setInputValue] = useState('')

  const step = steps[currentStep]

  const pushToStack = () => {
    if (inputValue.trim() === '') return
    
    const newStack = [...step.stack, inputValue]
    const newStep: StackStep = {
      stack: newStack,
      operation: 'push',
      value: inputValue,
      message: `Ajout de "${inputValue}" au sommet de la pile`
    }
    
    setSteps([...steps, newStep])
    setCurrentStep(steps.length)
    setInputValue('')
  }

  const popFromStack = () => {
    if (step.stack.length === 0) return
    
    const poppedValue = step.stack[step.stack.length - 1]
    const newStack = step.stack.slice(0, -1)
    const newStep: StackStep = {
      stack: newStack,
      operation: 'pop',
      value: poppedValue,
      message: `Retrait de "${poppedValue}" du sommet de la pile`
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
          {/* Visualisation de la pile */}
          <div className="flex flex-col-reverse items-center w-32">
            {step.stack.map((value, index) => {
              const isTop = index === step.stack.length - 1
              const isOperation = 
                (step.operation === 'push' && index === step.stack.length - 1) ||
                (step.operation === 'pop' && index === step.stack.length)
              
              return (
                <div 
                  key={index}
                  className={`
                    w-full h-12 flex items-center justify-center font-bold text-sm
                    border border-slate-300 dark:border-slate-600
                    transition-all duration-500 ease-in-out
                    ${isTop 
                      ? 'bg-blue-500 text-white -translate-y-1 shadow-lg' 
                      : 'bg-slate-100 dark:bg-slate-700 text-slate-800 dark:text-slate-200'
                    }
                    ${isOperation ? 'animate-bounce' : ''}
                  `}
                >
                  {value}
                </div>
              )
            })}
            
            {/* Base de la pile */}
            <div className="w-full h-4 bg-slate-300 dark:bg-slate-600 rounded-b-md"></div>
          </div>
          
          {/* Indicateur du sommet */}
          <div className="text-xs text-slate-500 dark:text-slate-400 mt-2">Sommet</div>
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
              onKeyPress={(e) => e.key === 'Enter' && pushToStack()}
            />
            <button
              className="px-4 py-2 bg-green-500 hover:bg-green-600 text-white rounded-md transition-colors disabled:opacity-50"
              onClick={pushToStack}
              disabled={inputValue.trim() === ''}
            >
              Push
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
              onClick={popFromStack}
              disabled={step.stack.length === 0}
            >
              Pop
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
            Étape {currentStep + 1} / {steps.length} | Taille: {step.stack.length}
          </div>
        </div>
      </div>
    </div>
  )
}