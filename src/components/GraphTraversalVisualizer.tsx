"use client"
import { useState, useEffect } from 'react'

type GraphNode = {
  id: string
  label: string
}

type GraphEdge = {
  from: string
  to: string
}

type TraversalStep = {
  visited: string[]
  queueStack: string[] // Queue pour BFS, stack pour DFS
  current: string | null
  message: string
  type: 'bfs' | 'dfs'
}

export function GraphTraversalVisualizer() {
  // Graphe exemple
  const nodes: GraphNode[] = [
    { id: 'A', label: 'A' },
    { id: 'B', label: 'B' },
    { id: 'C', label: 'C' },
    { id: 'D', label: 'D' },
    { id: 'E', label: 'E' },
    { id: 'F', label: 'F' }
  ]
  
  const edges: GraphEdge[] = [
    { from: 'A', to: 'B' },
    { from: 'A', to: 'C' },
    { from: 'B', to: 'D' },
    { from: 'B', to: 'E' },
    { from: 'C', to: 'F' },
    { from: 'E', to: 'F' }
  ]
  
  const startNode = 'A'
  
  const [bfsSteps, setBfsSteps] = useState<TraversalStep[]>([])
  const [dfsSteps, setDfsSteps] = useState<TraversalStep[]>([])
  const [currentStep, setCurrentStep] = useState(0)
  const [isPlaying, setIsPlaying] = useState(false)
  const [speed, setSpeed] = useState(1000)
  const [traversalType, setTraversalType] = useState<'bfs' | 'dfs'>('bfs')

  // Générer les étapes pour BFS
  useEffect(() => {
    const generateBFSSteps = () => {
      const stepsArray: TraversalStep[] = []
      
      const visited: string[] = []
      const queue: string[] = [startNode]
      
      stepsArray.push({
        visited: [...visited],
        queueStack: [...queue],
        current: null,
        message: `Initialisation: ajouter ${startNode} à la file`,
        type: 'bfs'
      })
      
      while (queue.length > 0) {
        const current = queue.shift()!
        
        if (!visited.includes(current)) {
          visited.push(current)
          
          stepsArray.push({
            visited: [...visited],
            queueStack: [...queue],
            current: current,
            message: `Visite du nœud ${current}`,
            type: 'bfs'
          })
          
          // Ajouter les voisins non visités à la file
          const neighbors = edges
            .filter(edge => edge.from === current && !visited.includes(edge.to) && !queue.includes(edge.to))
            .map(edge => edge.to)
          
          queue.push(...neighbors)
          
          if (neighbors.length > 0) {
            stepsArray.push({
              visited: [...visited],
              queueStack: [...queue],
              current: current,
              message: `Ajout des voisins de ${current} à la file: ${neighbors.join(', ')}`,
              type: 'bfs'
            })
          }
        }
      }
      
      setBfsSteps(stepsArray)
    }
    
    generateBFSSteps()
  }, [])

  // Générer les étapes pour DFS
  useEffect(() => {
    const generateDFSSteps = () => {
      const stepsArray: TraversalStep[] = []
      
      const visited: string[] = []
      const stack: string[] = [startNode]
      
      stepsArray.push({
        visited: [...visited],
        queueStack: [...stack],
        current: null,
        message: `Initialisation: ajouter ${startNode} à la pile`,
        type: 'dfs'
      })
      
      while (stack.length > 0) {
        const current = stack.pop()!
        
        if (!visited.includes(current)) {
          visited.push(current)
          
          stepsArray.push({
            visited: [...visited],
            queueStack: [...stack],
            current: current,
            message: `Visite du nœud ${current}`,
            type: 'dfs'
          })
          
          // Ajouter les voisins non visités à la pile (en ordre inverse pour l'ordre naturel)
          const neighbors = edges
            .filter(edge => edge.from === current && !visited.includes(edge.to) && !stack.includes(edge.to))
            .map(edge => edge.to)
            .reverse()
          
          stack.push(...neighbors.reverse())
          
          if (neighbors.length > 0) {
            stepsArray.push({
              visited: [...visited],
              queueStack: [...stack],
              current: current,
              message: `Ajout des voisins de ${current} à la pile: ${neighbors.join(', ')}`,
              type: 'dfs'
            })
          }
        }
      }
      
      setDfsSteps(stepsArray)
    }
    
    generateDFSSteps()
  }, [])

  const steps = traversalType === 'bfs' ? bfsSteps : dfsSteps
  const step = steps[currentStep] || { visited: [], queueStack: [], current: null, message: '', type: traversalType }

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
  }, [isPlaying, currentStep, steps.length, speed, traversalType])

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

  return (
    <div className="space-y-4 p-4 bg-white dark:bg-slate-800 rounded-lg border border-slate-200 dark:border-slate-700 shadow-sm">
      <div className="min-h-[350px] flex flex-col">
        <div className="flex-1 flex items-center justify-center mb-4">
          {/* Visualisation du graphe */}
          <div className="relative w-full h-64">
            {/* Dessiner les arêtes */}
            <svg className="absolute inset-0 w-full h-full">
              {edges.map((edge, index) => {
                const fromNode = nodes.find(n => n.id === edge.from)!
                const toNode = nodes.find(n => n.id === edge.to)!
                
                // Positionner les nœuds en cercle
                const centerX = 200
                const centerY = 100
                const radius = 80
                
                const fromAngle = (nodes.indexOf(fromNode) / nodes.length) * 2 * Math.PI
                const toAngle = (nodes.indexOf(toNode) / nodes.length) * 2 * Math.PI
                
                const fromX = centerX + radius * Math.cos(fromAngle)
                const fromY = centerY + radius * Math.sin(fromAngle)
                const toX = centerX + radius * Math.cos(toAngle)
                const toY = centerY + radius * Math.sin(toAngle)
                
                return (
                  <g key={index}>
                    <line
                      x1={fromX}
                      y1={fromY}
                      x2={toX}
                      y2={toY}
                      stroke="#94A3B8"
                      strokeWidth="2"
                      markerEnd="url(#arrowhead)"
                    />
                  </g>
                )
              })}
              
              {/* Définir la flèche pour les arêtes */}
              <defs>
                <marker
                  id="arrowhead"
                  markerWidth="10"
                  markerHeight="7"
                  refX="9"
                  refY="3.5"
                  orient="auto"
                >
                  <polygon points="0 0, 10 3.5, 0 7" fill="#94A3B8" />
                </marker>
              </defs>
            </svg>
            
            {/* Dessiner les nœuds */}
            {nodes.map((node, index) => {
              const angle = (index / nodes.length) * 2 * Math.PI
              const centerX = 200
              const centerY = 100
              const radius = 80
              const x = centerX + radius * Math.cos(angle)
              const y = centerY + radius * Math.sin(angle)
              
              const isCurrent = step.current === node.id
              const isVisited = step.visited.includes(node.id)
              const isInQueueStack = step.queueStack.includes(node.id)
              
              let bgColor = "bg-slate-100 dark:bg-slate-700"
              if (isCurrent) bgColor = "bg-blue-500 text-white"
              else if (isVisited) bgColor = "bg-green-500 text-white"
              else if (isInQueueStack) bgColor = "bg-yellow-500 text-white"
              
              return (
                <div
                  key={node.id}
                  className={`
                    absolute w-12 h-12 rounded-full flex items-center justify-center font-bold text-sm
                    transition-all duration-300 ease-in-out
                    ${bgColor}
                    ${isCurrent ? 'scale-110 shadow-lg ring-2 ring-blue-300' : ''}
                  `}
                  style={{
                    left: `${x - 24}px`,
                    top: `${y - 24}px`
                  }}
                >
                  {node.label}
                </div>
              )
            })}
          </div>
        </div>
        
        {/* Légende */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3 text-sm mb-4">
          <div className="flex items-center gap-2">
            <div className="w-4 h-4 bg-slate-100 dark:bg-slate-700 rounded-full"></div>
            <span>Non visité</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-4 h-4 bg-blue-500 rounded-full"></div>
            <span>En cours</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-4 h-4 bg-green-500 rounded-full"></div>
            <span>Visité</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-4 h-4 bg-yellow-500 rounded-full"></div>
            <span>{traversalType === 'bfs' ? 'En file' : 'En pile'}</span>
          </div>
        </div>
        
        {/* Message d'étape */}
        <div className="p-3 bg-blue-50 dark:bg-blue-900/30 text-blue-800 dark:text-blue-200 rounded-lg text-center">
          {step.message}
        </div>
        
        {/* File ou pile */}
        <div className="mt-4">
          <h3 className="font-medium mb-2">
            {traversalType === 'bfs' ? 'File (FIFO)' : 'Pile (LIFO)'} :
          </h3>
          <div className="flex flex-wrap gap-2">
            {step.queueStack.map((nodeId, index) => {
              const node = nodes.find(n => n.id === nodeId)
              return (
                <div 
                  key={index} 
                  className="px-3 py-1 bg-yellow-100 dark:bg-yellow-900/50 text-yellow-800 dark:text-yellow-200 rounded-full text-sm"
                >
                  {node?.label}
                </div>
              )
            })}
            {step.queueStack.length === 0 && (
              <div className="text-slate-500 dark:text-slate-400 italic">
                Vide
              </div>
            )}
          </div>
        </div>
      </div>
      
      <div className="space-y-3">
        <div className="flex gap-3 items-center justify-center">
          <button 
            className={`px-4 py-2 rounded-md transition-colors ${
              traversalType === 'bfs' 
                ? 'bg-blue-500 text-white' 
                : 'bg-slate-100 dark:bg-slate-700 hover:bg-slate-200 dark:hover:bg-slate-600'
            }`}
            onClick={() => {
              setTraversalType('bfs')
              setCurrentStep(0)
            }}
          >
            BFS (Largeur)
          </button>
          <button 
            className={`px-4 py-2 rounded-md transition-colors ${
              traversalType === 'dfs' 
                ? 'bg-blue-500 text-white' 
                : 'bg-slate-100 dark:bg-slate-700 hover:bg-slate-200 dark:hover:bg-slate-600'
            }`}
            onClick={() => {
              setTraversalType('dfs')
              setCurrentStep(0)
            }}
          >
            DFS (Profondeur)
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
  )
}