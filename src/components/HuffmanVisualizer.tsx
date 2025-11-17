"use client"
import { useState, useEffect } from 'react'

type HuffmanNode = {
  char?: string
  freq: number
  left?: HuffmanNode
  right?: HuffmanNode
  code?: string
}

type HuffmanStep = {
  nodes: HuffmanNode[]
  merged?: { left: HuffmanNode; right: HuffmanNode; newNode: HuffmanNode }
  codes: Record<string, string>
  message: string
}

export function HuffmanVisualizer() {
  const [inputText, setInputText] = useState('HELLO WORLD')
  const [steps, setSteps] = useState<HuffmanStep[]>([])
  const [currentStep, setCurrentStep] = useState(0)
  const [isPlaying, setIsPlaying] = useState(false)
  const [speed, setSpeed] = useState(1000)

  // Fonction pour compter les fréquences des caractères
  const getFrequencies = (text: string): Record<string, number> => {
    const freq: Record<string, number> = {}
    for (const char of text) {
      freq[char] = (freq[char] || 0) + 1
    }
    return freq
  }

  // Fonction pour construire l'arbre de Huffman
  const buildHuffmanTree = (freq: Record<string, number>) => {
    const stepsArray: HuffmanStep[] = []
    
    // Créer les nœuds feuilles
    let nodes: HuffmanNode[] = Object.entries(freq).map(([char, frequency]) => ({
      char,
      freq: frequency
    }))
    
    stepsArray.push({
      nodes: [...nodes],
      codes: {},
      message: "Initialisation : création des nœuds pour chaque caractère"
    })
    
    // Construire l'arbre
    while (nodes.length > 1) {
      // Trier les nœuds par fréquence croissante
      nodes.sort((a, b) => a.freq - b.freq)
      
      // Prendre les deux nœuds avec les fréquences les plus basses
      const left = nodes[0]
      const right = nodes[1]
      
      // Créer un nouveau nœud avec ces deux nœuds comme enfants
      const newNode: HuffmanNode = {
        freq: left.freq + right.freq,
        left,
        right
      }
      
      // Retirer les deux nœuds et ajouter le nouveau
      nodes = nodes.slice(2)
      nodes.push(newNode)
      
      stepsArray.push({
        nodes: [...nodes],
        merged: { left, right, newNode },
        codes: {},
        message: `Fusion des nœuds '${left.char || '[]'}'(${left.freq}) et '${right.char || '[]'}'(${right.freq})`
      })
    }
    
    return { root: nodes[0], steps: stepsArray }
  }

  // Fonction pour générer les codes de Huffman
  const generateCodes = (root: HuffmanNode): Record<string, string> => {
    const codes: Record<string, string> = {}
    
    const traverse = (node: HuffmanNode | undefined, code: string) => {
      if (!node) return
      
      // Si c'est une feuille, enregistrer le code
      if (node.char) {
        codes[node.char] = code
        node.code = code
        return
      }
      
      // Traverser gauche (0) et droite (1)
      traverse(node.left, code + '0')
      traverse(node.right, code + '1')
    }
    
    traverse(root, '')
    return codes
  }

  // Générer les étapes de l'algorithme
  useEffect(() => {
    const freq = getFrequencies(inputText)
    const { root, steps: treeSteps } = buildHuffmanTree(freq)
    const codes = generateCodes(root)
    
    // Ajouter l'étape finale avec les codes
    const finalStep: HuffmanStep = {
      nodes: [root],
      codes,
      message: "Arbre de Huffman complet avec codes générés"
    }
    
    setSteps([...treeSteps, finalStep])
  }, [inputText])

  const step = steps[currentStep] || { nodes: [], codes: {}, message: "" }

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

  // Fonction pour rendre récursivement un arbre
  const renderTree = (node: HuffmanNode | undefined, depth = 0): JSX.Element | null => {
    if (!node) return null
    
    const isMergedInCurrentStep = step.merged && 
      (step.merged.left === node || step.merged.right === node || step.merged.newNode === node)
    
    const nodeClasses = `
      w-16 h-16 rounded-full flex flex-col items-center justify-center font-bold text-xs
      transition-all duration-300 ease-in-out
      ${isMergedInCurrentStep 
        ? 'bg-blue-500 text-white scale-110 shadow-lg' 
        : node.char 
          ? 'bg-green-500 text-white' 
          : 'bg-purple-500 text-white'
      }
    `
    
    return (
      <div className="flex flex-col items-center" key={`${node.char || 'internal'}-${depth}`}>
        <div className={nodeClasses}>
          <div>{node.char || '●'}</div>
          <div>{node.freq}</div>
          {node.code && <div className="text-xxs">{node.code}</div>}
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

  if (steps.length === 0) return <div>Chargement...</div>

  return (
    <div className="space-y-4 p-4 bg-white dark:bg-slate-800 rounded-lg border border-slate-200 dark:border-slate-700 shadow-sm">
      <div className="min-h-[400px] flex flex-col">
        <div className="flex-1 flex flex-col items-center justify-center mb-6">
          {step.nodes.length > 0 && renderTree(step.nodes[0])}
          
          {step.message && (
            <div className="mt-4 p-3 bg-blue-50 dark:bg-blue-900/30 text-blue-800 dark:text-blue-200 rounded-lg text-center max-w-md">
              {step.message}
            </div>
          )}
          
          {/* Codes de Huffman */}
          {Object.keys(step.codes).length > 0 && (
            <div className="mt-6 w-full max-w-2xl">
              <h3 className="font-medium mb-2">Codes de Huffman :</h3>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-2">
                {Object.entries(step.codes).map(([char, code]) => (
                  <div 
                    key={char} 
                    className="flex items-center justify-between p-2 bg-slate-100 dark:bg-slate-700 rounded"
                  >
                    <span className="font-mono">
                      {char === ' ' ? 'ESPACE' : char}
                    </span>
                    <span className="font-mono font-bold text-blue-600 dark:text-blue-400">
                      {code}
                    </span>
                  </div>
                ))}
              </div>
              
              {/* Exemple de compression */}
              <div className="mt-4 p-3 bg-green-50 dark:bg-green-900/20 rounded">
                <h4 className="font-medium mb-2">Exemple de compression :</h4>
                <div className="space-y-2">
                  <div>
                    <div className="text-sm text-slate-600 dark:text-slate-400">Texte original :</div>
                    <div className="font-mono">{inputText}</div>
                  </div>
                  <div>
                    <div className="text-sm text-slate-600 dark:text-slate-400">Texte compressé :</div>
                  <div className="font-mono">
                    {inputText.split('')
                      .map(char => step.codes[char] ?? '')
                      .join('')}
                  </div>
                  </div>
                  <div className="flex gap-4 text-sm">
                    <div>
                      Taille originale : {inputText.length * 8} bits
                    </div>
                    <div>
                      Taille compressée : {
                        inputText.split('')
                          .reduce((acc, char) => acc + ((step.codes[char]?.length) ?? 0), 0)
                      } bits
                    </div>
                    <div className="font-bold text-green-600 dark:text-green-400">
                      Gain : {(() => {
                        const original = inputText.length * 8
                        const compressed = inputText
                          .split('')
                          .reduce((acc, char) => acc + ((step.codes[char]?.length) ?? 0), 0)
                        return original > 0 ? Math.round((1 - compressed / original) * 100) : 0
                      })()}%
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
        
        {/* Contrôles */}
        <div className="space-y-3">
          <div className="flex gap-2">
            <input
              type="text"
              value={inputText}
              onChange={(e) => setInputText(e.target.value.toUpperCase())}
              placeholder="Texte à compresser"
              className="flex-1 px-3 py-2 border border-slate-300 dark:border-slate-600 rounded-md bg-white dark:bg-slate-700 text-slate-900 dark:text-slate-100"
            />
            <button
              className="px-4 py-2 bg-blue-500 hover:bg-blue-600 text-white rounded-md transition-colors"
              onClick={reset}
            >
              Actualiser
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
