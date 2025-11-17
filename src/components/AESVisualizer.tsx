"use client"
import { useState, useEffect, useCallback } from 'react'


type AESState = {
  round: number
  state: number[][]
  key: number[][]
  message: string
}

const textToBytes = (text: string): number[] => {
  const bytes = []
  for (let i = 0; i < text.length; i++) {
    bytes.push(text.charCodeAt(i))
  }
  return bytes
}

const createMatrix = (bytes: number[]): number[][] => {
  const matrix: number[][] = [[], [], [], []]
  for (let i = 0; i < 16; i++) {
    matrix[i % 4][Math.floor(i / 4)] = bytes[i] || 0
  }
  return matrix
}

const matrixToString = (matrix: number[][]): string => {
  return matrix
    .map(row => row.map(byte => byte.toString(16).padStart(2, '0')).join(' '))
    .join('\n')
}

export function AESVisualizer() {
  const [inputText, setInputText] = useState('HELLO AES')
  const [key, setKey] = useState('SECRETKEY1234567')
  const [steps, setSteps] = useState<AESState[]>([])
  const [currentStep, setCurrentStep] = useState(0)
  const [isPlaying, setIsPlaying] = useState(false)
  const [speed, setSpeed] = useState(1000)

  const simulateAES = useCallback(() => {
    const stepsArray: AESState[] = []
    
    // Convertir l'entrée en bytes
    const inputBytes = textToBytes(inputText.padEnd(16, '\0').substring(0, 16))
    const keyBytes = textToBytes(key.padEnd(16, '\0').substring(0, 16))
    
    // Créer les matrices
    let state = createMatrix(inputBytes)
    const keyMatrix = createMatrix(keyBytes)
    
    // Étape initiale : AddRoundKey
    stepsArray.push({
      round: 0,
      state: JSON.parse(JSON.stringify(state)),
      key: JSON.parse(JSON.stringify(keyMatrix)),
      message: "Initialisation : AddRoundKey (XOR avec la clé)"
    })
    
    // Simuler 10 rounds d'AES
    for (let round = 1; round <= 10; round++) {
      // SubBytes
      stepsArray.push({
        round,
        state: JSON.parse(JSON.stringify(state)),
        key: JSON.parse(JSON.stringify(keyMatrix)),
        message: `Round ${round} : SubBytes (substitution non linéaire)`
      })
      
      // ShiftRows
      stepsArray.push({
        round,
        state: JSON.parse(JSON.stringify(state)),
        key: JSON.parse(JSON.stringify(keyMatrix)),
        message: `Round ${round} : ShiftRows (permutation cyclique)`
      })
      
      // MixColumns (sauf pour le dernier round)
      if (round < 10) {
        stepsArray.push({
          round,
          state: JSON.parse(JSON.stringify(state)),
          key: JSON.parse(JSON.stringify(keyMatrix)),
          message: `Round ${round} : MixColumns (mélange linéaire)`
        })
      }
      
      // AddRoundKey
      stepsArray.push({
        round,
        state: JSON.parse(JSON.stringify(state)),
        key: JSON.parse(JSON.stringify(keyMatrix)),
        message: `Round ${round} : AddRoundKey (XOR avec clé de round)`
      })
    }
    
    setSteps(stepsArray)
  }, [inputText, key])

  // Exécuter la simulation quand les paramètres changent
  useEffect(() => {
    simulateAES()
  }, [simulateAES])

  const step = steps[currentStep] || { 
    round: 0, 
    state: [[], [], [], []], 
    key: [[], [], [], []], 
    message: "" 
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
      simulateAES()
    }
    setIsPlaying(!isPlaying)
  }
  
  const reset = () => {
    setIsPlaying(false)
    setCurrentStep(0)
    simulateAES()
  }

  if (steps.length === 0) return <div>Chargement...</div>

  return (
    <div className="space-y-4 p-4 bg-white dark:bg-slate-800 rounded-lg border border-slate-200 dark:border-slate-700 shadow-sm">
      <div className="min-h-[500px] flex flex-col">
        <div className="flex-1 flex flex-col items-center justify-center mb-6">
          {/* Visualisation de l'état AES */}
          <div className="w-full max-w-4xl grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <h3 className="font-medium mb-2">État courant (State) :</h3>
              <div className="p-4 bg-slate-100 dark:bg-slate-700 rounded-lg font-mono text-sm">
                <pre>{matrixToString(step.state)}</pre>
              </div>
            </div>
            
            <div>
              <h3 className="font-medium mb-2">Clé (Key) :</h3>
              <div className="p-4 bg-slate-100 dark:bg-slate-700 rounded-lg font-mono text-sm">
                <pre>{matrixToString(step.key)}</pre>
              </div>
            </div>
          </div>
          
          {/* Données d'entrée */}
          <div className="mt-6 w-full max-w-2xl grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <h3 className="font-medium mb-2">Texte à chiffrer :</h3>
              <div className="p-3 bg-blue-50 dark:bg-blue-900/20 rounded">
                « {inputText} »
              </div>
            </div>
            
            <div>
              <h3 className="font-medium mb-2">Clé secrète :</h3>
              <div className="p-3 bg-green-50 dark:bg-green-900/20 rounded">
                « {key} »
              </div>
            </div>
          </div>
          
          {step.message && (
            <div className="mt-4 p-3 bg-blue-50 dark:bg-blue-900/30 text-blue-800 dark:text-blue-200 rounded-lg text-center max-w-md">
              {step.message}
            </div>
          )}
          
          {/* Informations sur AES */}
          <div className="mt-6 w-full max-w-4xl">
            <h3 className="font-medium mb-2">Fonctionnement de l’AES :</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
              <div className="p-3 bg-slate-100 dark:bg-slate-700 rounded">
                <h4 className="font-medium">Taille de bloc</h4>
                <p>128 bits (16 octets) organisés en matrice 4×4</p>
              </div>
              <div className="p-3 bg-slate-100 dark:bg-slate-700 rounded">
                <h4 className="font-medium">Tailles de clé</h4>
                <p>128, 192 ou 256 bits (AES-128, AES-192, AES-256)</p>
              </div>
              <div className="p-3 bg-slate-100 dark:bg-slate-700 rounded">
                <h4 className="font-medium">Nombre de rounds</h4>
                <p>10 rounds (AES-128), 12 (AES-192), 14 (AES-256)</p>
              </div>
              <div className="p-3 bg-slate-100 dark:bg-slate-700 rounded">
                <h4 className="font-medium">Sécurité</h4>
                <p>Standard de chiffrement approuvé par le gouvernement américain</p>
              </div>
            </div>
          </div>
        </div>
        
        {/* Contrôles */}
        <div className="space-y-3">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            <div>
              <label className="block text-sm font-medium mb-1">Texte à chiffrer</label>
              <input
                type="text"
                value={inputText}
                onChange={(e) => setInputText(e.target.value)}
                className="w-full px-3 py-2 border border-slate-300 dark:border-slate-600 rounded-md bg-white dark:bg-slate-700 text-slate-900 dark:text-slate-100"
                placeholder="Texte à chiffrer"
              />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">Clé secrète</label>
              <input
                type="text"
                value={key}
                onChange={(e) => setKey(e.target.value)}
                className="w-full px-3 py-2 border border-slate-300 dark:border-slate-600 rounded-md bg-white dark:bg-slate-700 text-slate-900 dark:text-slate-100"
                placeholder="Clé secrète"
              />
            </div>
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
            Round {step.round} / 10 | Étape {currentStep + 1} / {steps.length}
          </div>
        </div>
      </div>
    </div>
  )
}
