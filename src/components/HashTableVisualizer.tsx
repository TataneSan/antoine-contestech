"use client"
import { useState } from 'react'

type HashStep = {
  table: (string | null)[]
  operation: 'insert' | 'search' | 'delete' | 'init'
  key?: string
  index?: number
  message: string
}

export function HashTableVisualizer() {
  const [size] = useState(10)
  const [steps, setSteps] = useState<HashStep[]>([
    { 
      table: Array(size).fill(null), 
      operation: 'init', 
      message: `Table de hachage initialisée avec ${size} emplacements` 
    }
  ])
  const [currentStep, setCurrentStep] = useState(0)
  const [inputKey, setInputKey] = useState('')

  const step = steps[currentStep]

  // Fonction de hachage simple
  const hash = (key: string) => {
    let hash = 0
    for (let i = 0; i < key.length; i++) {
      hash = (hash * 31 + key.charCodeAt(i)) % size
    }
    return hash
  }

  const insert = () => {
    if (inputKey.trim() === '') return
    
    const index = hash(inputKey)
    const newTable = [...step.table]
    
    // Gestion des collisions par adressage ouvert (linéaire)
    let insertIndex = index
    let attempts = 0
    while (newTable[insertIndex] !== null && attempts < size) {
      insertIndex = (insertIndex + 1) % size
      attempts++
    }
    
    if (attempts < size) {
      newTable[insertIndex] = inputKey
      const newStep: HashStep = {
        table: newTable,
        operation: 'insert',
        key: inputKey,
        index: insertIndex,
        message: `Insertion de "${inputKey}" à l'index ${insertIndex} (haché à ${index})`
      }
      
      setSteps([...steps, newStep])
      setCurrentStep(steps.length)
    } else {
      const newStep: HashStep = {
        table: newTable,
        operation: 'insert',
        key: inputKey,
        message: `Impossible d'insérer "${inputKey}" - table pleine !`
      }
      
      setSteps([...steps, newStep])
      setCurrentStep(steps.length)
    }
    
    setInputKey('')
  }

  const search = () => {
    if (inputKey.trim() === '') return
    
    const index = hash(inputKey)
    const newTable = [...step.table]
    
    // Recherche avec gestion des collisions
    let searchIndex = index
    let attempts = 0
    while (attempts < size) {
      if (newTable[searchIndex] === inputKey) {
        const newStep: HashStep = {
          table: newTable,
          operation: 'search',
          key: inputKey,
          index: searchIndex,
          message: `Clé "${inputKey}" trouvée à l'index ${searchIndex} (haché à ${index})`
        }
        
        setSteps([...steps, newStep])
        setCurrentStep(steps.length)
        setInputKey('')
        return
      } else if (newTable[searchIndex] === null) {
        break
      }
      
      searchIndex = (searchIndex + 1) % size
      attempts++
    }
    
    const newStep: HashStep = {
      table: newTable,
      operation: 'search',
      key: inputKey,
      message: `Clé "${inputKey}" non trouvée`
    }
    
    setSteps([...steps, newStep])
    setCurrentStep(steps.length)
    setInputKey('')
  }

  const deleteKey = () => {
    if (inputKey.trim() === '') return
    
    const index = hash(inputKey)
    const newTable = [...step.table]
    
    // Recherche avec gestion des collisions
    let searchIndex = index
    let attempts = 0
    while (attempts < size) {
      if (newTable[searchIndex] === inputKey) {
        newTable[searchIndex] = null // Marquer comme supprimé
        const newStep: HashStep = {
          table: newTable,
          operation: 'delete',
          key: inputKey,
          index: searchIndex,
          message: `Clé "${inputKey}" supprimée de l'index ${searchIndex} (haché à ${index})`
        }
        
        setSteps([...steps, newStep])
        setCurrentStep(steps.length)
        setInputKey('')
        return
      } else if (newTable[searchIndex] === null) {
        break
      }
      
      searchIndex = (searchIndex + 1) % size
      attempts++
    }
    
    const newStep: HashStep = {
      table: newTable,
      operation: 'delete',
      key: inputKey,
      message: `Impossible de supprimer "${inputKey}" - clé non trouvée`
    }
    
    setSteps([...steps, newStep])
    setCurrentStep(steps.length)
    setInputKey('')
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
          {/* Visualisation de la table de hachage */}
          <div className="grid grid-cols-5 gap-2 mb-6">
            {step.table.map((value, index) => {
              const isOperation = step.index === index
              const isFilled = value !== null
              
              return (
                <div 
                  key={index}
                  className={`
                    w-16 h-16 flex flex-col items-center justify-center font-bold text-sm
                    border-2 border-slate-300 dark:border-slate-600 rounded-md
                    transition-all duration-300 ease-in-out
                    ${isFilled 
                      ? (isOperation 
                          ? 'bg-blue-500 text-white scale-110 shadow-lg' 
                          : 'bg-green-500 text-white')
                      : 'bg-slate-100 dark:bg-slate-700 text-slate-800 dark:text-slate-200'
                    }
                    ${isOperation && step.operation === 'search' ? 'ring-4 ring-yellow-400' : ''}
                    ${isOperation && step.operation === 'delete' ? 'ring-4 ring-red-400' : ''}
                  `}
                >
                  <div className="text-xs opacity-75">[{index}]</div>
                  <div className="truncate w-full text-center px-1">{value || ''}</div>
                </div>
              )
            })}
          </div>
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
              value={inputKey}
              onChange={(e) => setInputKey(e.target.value)}
              placeholder="Clé à insérer/rechercher/supprimer"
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
              disabled={inputKey.trim() === ''}
            >
              Insérer
            </button>
            <button
              className="px-4 py-2 bg-blue-500 hover:bg-blue-600 text-white rounded-md transition-colors disabled:opacity-50"
              onClick={search}
              disabled={inputKey.trim() === ''}
            >
              Chercher
            </button>
            <button
              className="px-4 py-2 bg-red-500 hover:bg-red-600 text-white rounded-md transition-colors disabled:opacity-50"
              onClick={deleteKey}
              disabled={inputKey.trim() === ''}
            >
              Supprimer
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
              className="px-3 py-2 bg-slate-100 dark:bg-slate-700 hover:bg-slate-200 dark:hover:bg-slate-600 rounded-md transition-colors disabled:opacity-50 flex items-center gap-2"
              onClick={goToNext}
              disabled={currentStep === steps.length - 1}
            >
              Suivant →
            </button>
          </div>
          
          <div className="text-center text-sm text-slate-600 dark:text-slate-400">
            Étape {currentStep + 1} / {steps.length} | Taille: {size}
          </div>
        </div>
      </div>
    </div>
  )
}