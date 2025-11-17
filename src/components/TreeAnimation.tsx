"use client"
import { useState, useEffect } from 'react'

// Type pour représenter un nœud d'arbre
type TreeNode = {
  value: string | number
  left?: TreeNode
  right?: TreeNode
  id: string
}

// Type pour une étape d'animation
type TreeStep = {
  tree: TreeNode | null
  highlighted?: string[] // IDs des nœuds à mettre en évidence
  message?: string // Message à afficher pour cette étape
}

export function TreeAnimation({ steps }: { steps: TreeStep[] }) {
  const [currentStep, setCurrentStep] = useState(0)
  const [direction, setDirection] = useState(0) // -1 for prev, 1 for next
  const step = steps[currentStep] || { tree: null }

  useEffect(() => {
    if (direction !== 0) {
      const timer = setTimeout(() => setDirection(0), 300)
      return () => clearTimeout(timer)
    }
  }, [direction])

  const goToPrev = () => {
    setDirection(-1)
    setCurrentStep(Math.max(0, currentStep - 1))
  }
  
  const goToNext = () => {
    setDirection(1)
    setCurrentStep(Math.min(steps.length - 1, currentStep + 1))
  }

  // Fonction pour rendre récursivement un arbre
  const renderTree = (node: TreeNode | undefined, depth = 0): JSX.Element | null => {
    if (!node) return null
    
    const isHighlighted = step.highlighted?.includes(node.id)
    const nodeClasses = `
      w-12 h-12 rounded-full flex items-center justify-center font-bold text-sm
      transition-all duration-300 ease-in-out
      ${isHighlighted 
        ? (direction === 1 
            ? 'bg-blue-500 text-white scale-110 shadow-lg' 
            : 'bg-yellow-500 text-white scale-110 shadow-lg')
        : 'bg-slate-100 dark:bg-slate-700 text-slate-800 dark:text-slate-200'
      }
      ${direction === -1 && isHighlighted ? 'animate-pulse' : ''}
    `
    
    return (
      <div className="flex flex-col items-center" key={node.id}>
        <div className={nodeClasses}>
          {node.value}
        </div>
        {(node.left || node.right) && (
          <div className="flex mt-4 gap-8">
            {node.left && (
              <div className="flex flex-col items-center">
                <div className="w-px h-4 bg-slate-300 dark:bg-slate-600"></div>
                {renderTree(node.left, depth + 1)}
              </div>
            )}
            {node.right && (
              <div className="flex flex-col items-center">
                <div className="w-px h-4 bg-slate-300 dark:bg-slate-600"></div>
                {renderTree(node.right, depth + 1)}
              </div>
            )}
          </div>
        )}
      </div>
    )
  }

  return (
    <div className="space-y-4 p-4 bg-white dark:bg-slate-800 rounded-lg border border-slate-200 dark:border-slate-700 shadow-sm">
      <div className="min-h-[250px] flex flex-col items-center justify-center">
        {step.tree ? (
          renderTree(step.tree)
        ) : (
          <div className="text-slate-500 dark:text-slate-400 italic">Arbre vide</div>
        )}
        {step.message && (
          <div className="mt-4 p-3 bg-blue-50 dark:bg-blue-900/30 text-blue-800 dark:text-blue-200 rounded-lg text-center max-w-md">
            {step.message}
          </div>
        )}
      </div>
      
      <div className="space-y-3">
        <div className="flex gap-3 items-center justify-center">
          <button 
            className="px-3 py-2 bg-slate-100 dark:bg-slate-700 hover:bg-slate-200 dark:hover:bg-slate-600 rounded-md transition-colors disabled:opacity-50 flex items-center gap-2"
            onClick={goToPrev}
            disabled={currentStep === 0}
          >
            ← Précédent
          </button>
          <span className="text-sm text-slate-600 dark:text-slate-400">
            Étape {currentStep + 1} / {steps.length}
          </span>
          <button 
            className="px-3 py-2 bg-slate-100 dark:bg-slate-700 hover:bg-slate-200 dark:hover:bg-slate-600 rounded-md transition-colors disabled:opacity-50 flex items-center gap-2"
            onClick={goToNext}
            disabled={currentStep === steps.length - 1}
          >
            Suivant →
          </button>
        </div>
      </div>
    </div>
  )
}