"use client"
import { useState, useEffect } from 'react'

type TreeNode = {
  value: number
  left?: TreeNode
  right?: TreeNode
  id: string
}

type BSTStep = {
  tree: TreeNode | null
  highlighted?: string[] // IDs des nœuds à mettre en évidence
  message?: string // Message à afficher pour cette étape
  operation?: 'insert' | 'search' | 'delete' | 'init'
}

export function BSTVisualizer() {
  const [steps, setSteps] = useState<BSTStep[]>([
    { 
      tree: null, 
      message: "Arbre binaire de recherche vide" 
    }
  ])
  const [currentStep, setCurrentStep] = useState(0)
  const [inputValue, setInputValue] = useState('')
  const [isPlaying, setIsPlaying] = useState(false)
  const [speed, setSpeed] = useState(1000)

  const step = steps[currentStep]

  // Fonction pour créer un nouveau nœud
  const createNode = (value: number, id: string): TreeNode => ({
    value,
    id
  })

  // Fonction récursive pour insérer un nœud dans l'arbre
  const insertNode = (tree: TreeNode | null, value: number, id: string): TreeNode => {
    if (!tree) {
      return createNode(value, id)
    }
    
    if (value < tree.value) {
      return {
        ...tree,
        left: insertNode(tree.left || null, value, `${tree.id}-L`)
      }
    } else if (value > tree.value) {
      return {
        ...tree,
        right: insertNode(tree.right || null, value, `${tree.id}-R`)
      }
    }
    
    // Valeur déjà présente, on ne fait rien
    return tree
  }

  // Fonction récursive pour rechercher une valeur dans l'arbre
  const searchNode = (tree: TreeNode | null, value: number): TreeNode | null => {
    if (!tree) return null
    
    if (value === tree.value) {
      return tree
    }
    
    if (value < tree.value) {
      return searchNode(tree.left || null, value)
    } else {
      return searchNode(tree.right || null, value)
    }
  }

  // Fonction pour insérer une valeur
  const insert = () => {
    if (inputValue.trim() === '') return
    
    const value = parseInt(inputValue)
    if (isNaN(value)) return
    
    const lastStep = steps[steps.length - 1]
    const newTree = insertNode(lastStep.tree, value, `node-${steps.length}`)
    
    const newStep: BSTStep = {
      tree: newTree,
      highlighted: [newTree.id],
      message: `Insertion de ${value} dans l'arbre`,
      operation: 'insert'
    }
    
    setSteps([...steps, newStep])
    setCurrentStep(steps.length)
    setInputValue('')
  }

  // Fonction pour rechercher une valeur
  const search = () => {
    if (inputValue.trim() === '') return
    
    const value = parseInt(inputValue)
    if (isNaN(value)) return
    
    const lastStep = steps[steps.length - 1]
    const foundNode = searchNode(lastStep.tree, value)
    
    const newStep: BSTStep = {
      tree: lastStep.tree,
      highlighted: foundNode ? [foundNode.id] : [],
      message: foundNode 
        ? `Valeur ${value} trouvée dans l'arbre` 
        : `Valeur ${value} non trouvée dans l'arbre`,
      operation: 'search'
    }
    
    setSteps([...steps, newStep])
    setCurrentStep(steps.length)
    setInputValue('')
  }

  // Fonction pour aller à l'étape précédente
  const goToPrev = () => {
    setIsPlaying(false)
    setCurrentStep(Math.max(0, currentStep - 1))
  }
  
  // Fonction pour aller à l'étape suivante
  const goToNext = () => {
    setIsPlaying(false)
    setCurrentStep(Math.min(steps.length - 1, currentStep + 1))
  }
  
  // Fonction pour jouer/pause l'animation
  const togglePlay = () => {
    if (currentStep >= steps.length - 1) {
      setCurrentStep(0)
    }
    setIsPlaying(!isPlaying)
  }
  
  // Fonction pour réinitialiser
  const reset = () => {
    setIsPlaying(false)
    setCurrentStep(0)
  }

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

  // Fonction pour rendre récursivement un arbre
  const renderTree = (node: TreeNode | undefined, depth = 0): JSX.Element | null => {
    if (!node) return null
    
    const isHighlighted = step.highlighted?.includes(node.id)
    const nodeClasses = `
      w-12 h-12 rounded-full flex items-center justify-center font-bold text-sm
      transition-all duration-300 ease-in-out
      ${isHighlighted 
        ? 'bg-blue-500 text-white scale-110 shadow-lg animate-pulse' 
        : 'bg-slate-100 dark:bg-slate-700 text-slate-800 dark:text-slate-200'
      }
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
      <div className="min-h-[300px] flex flex-col">
        <div className="flex-1 flex flex-col items-center justify-center mb-6">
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
        
        {/* Contrôles */}
        <div className="space-y-3">
          <div className="flex gap-2">
            <input
              type="number"
              value={inputValue}
              onChange={(e) => setInputValue(e.target.value)}
              placeholder="Valeur à insérer/rechercher"
              className="flex-1 px-3 py-2 border border-slate-300 dark:border-slate-600 rounded-md bg-white dark:bg-slate-700 text-slate-900 dark:text-slate-100"
              onKeyPress={(e) => {
                if (e.key === 'Enter') {
                  if (e.shiftKey) {
                    search()
                  } else {
                    insert()
                  }
                }
              }}
            />
            <button
              className="px-4 py-2 bg-green-500 hover:bg-green-600 text-white rounded-md transition-colors disabled:opacity-50"
              onClick={insert}
              disabled={inputValue.trim() === ''}
            >
              Insérer
            </button>
            <button
              className="px-4 py-2 bg-blue-500 hover:bg-blue-600 text-white rounded-md transition-colors disabled:opacity-50"
              onClick={search}
              disabled={inputValue.trim() === ''}
            >
              Chercher
            </button>
          </div>
          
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
    </div>
  )
}