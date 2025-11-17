"use client"
import { useState, useEffect } from 'react'

type GraphNode = {
  id: string
  label: string
}

type GraphEdge = {
  from: string
  to: string
  weight: number
}

type DijkstraStep = {
  distances: Record<string, number>
  previous: Record<string, string | null>
  visited: string[]
  current: string | null
  queue: { node: string; distance: number }[]
  message: string
}

export function DijkstraVisualizer() {
  // Graphe exemple : réseau de villes
  const nodes: GraphNode[] = [
    { id: 'A', label: 'Antibes' },
    { id: 'B', label: 'Grasse' },
    { id: 'C', label: 'Cannes' },
    { id: 'D', label: 'Marseille' },
    { id: 'E', label: 'Nice' },
    { id: 'F', label: 'Menton' }
  ]
  
  const edges: GraphEdge[] = [
    { from: 'A', to: 'B', weight: 4 },
    { from: 'A', to: 'D', weight: 5 },
    { from: 'A', to: 'E', weight: 3 },
    { from: 'B', to: 'C', weight: 2 },
    { from: 'B', to: 'F', weight: 3 },
    { from: 'C', to: 'F', weight: 4 },
    { from: 'D', to: 'F', weight: 6 },
    { from: 'E', to: 'B', weight: 2 }
  ]
  
  const startNode = 'A'
  const targetNode = 'C'
  
  const [steps, setSteps] = useState<DijkstraStep[]>([])
  const [currentStep, setCurrentStep] = useState(0)
  const [isPlaying, setIsPlaying] = useState(false)
  const [speed, setSpeed] = useState(1000)

  // Générer les étapes de l'algorithme de Dijkstra
  useEffect(() => {
    const generateSteps = () => {
      const stepsArray: DijkstraStep[] = []
      
      // Initialisation
      const distances: Record<string, number> = {}
      const previous: Record<string, string | null> = {}
      const visited: string[] = []
      
      // Initialiser toutes les distances à l'infini
      nodes.forEach(node => {
        distances[node.id] = Infinity
        previous[node.id] = null
      })
      
      // Distance du nœud de départ à lui-même est 0
      distances[startNode] = 0
      
      // File de priorité (simulée avec un tableau trié)
      let queue = [{ node: startNode, distance: 0 }]
      
      stepsArray.push({
        distances: { ...distances },
        previous: { ...previous },
        visited: [...visited],
        current: null,
        queue: [...queue],
        message: `Initialisation: distance de ${nodes.find(n => n.id === startNode)?.label} à elle-même = 0`
      })
      
      // Algorithme principal
      while (queue.length > 0) {
        // Extraire le nœud avec la plus petite distance
        queue.sort((a, b) => a.distance - b.distance)
        const current = queue.shift()!
        const currentNodeId = current.node
        
        // Si nous avons déjà visité ce nœud, passer au suivant
        if (visited.includes(currentNodeId)) {
          stepsArray.push({
            distances: { ...distances },
            previous: { ...previous },
            visited: [...visited],
            current: currentNodeId,
            queue: [...queue],
            message: `Le nœud ${nodes.find(n => n.id === currentNodeId)?.label} a déjà été visité, on le ignore`
          })
          continue
        }
        
        // Marquer le nœud comme visité
        visited.push(currentNodeId)
        
        stepsArray.push({
          distances: { ...distances },
          previous: { ...previous },
          visited: [...visited],
          current: currentNodeId,
          queue: [...queue],
          message: `Visite du nœud ${nodes.find(n => n.id === currentNodeId)?.label} (distance: ${distances[currentNodeId]})`
        })
        
        // Si nous avons atteint le nœud cible, nous pouvons arrêter
        if (currentNodeId === targetNode) {
          stepsArray.push({
            distances: { ...distances },
            previous: { ...previous },
            visited: [...visited],
            current: currentNodeId,
            queue: [...queue],
            message: `Chemin le plus court trouvé vers ${nodes.find(n => n.id === targetNode)?.label}!`
          })
          break
        }
        
        // Explorer les voisins
        const neighbors = edges.filter(edge => edge.from === currentNodeId)
        
        for (const edge of neighbors) {
          const neighborId = edge.to
          
          // Si le voisin a déjà été visité, passer au suivant
          if (visited.includes(neighborId)) {
            stepsArray.push({
              distances: { ...distances },
              previous: { ...previous },
              visited: [...visited],
              current: currentNodeId,
              queue: [...queue],
              message: `Voisin ${nodes.find(n => n.id === neighborId)?.label} déjà visité, ignoré`
            })
            continue
          }
          
          // Calculer la nouvelle distance
          const newDistance = distances[currentNodeId] + edge.weight
          
          stepsArray.push({
            distances: { ...distances },
            previous: { ...previous },
            visited: [...visited],
            current: currentNodeId,
            queue: [...queue],
            message: `Exploration du voisin ${nodes.find(n => n.id === neighborId)?.label}, distance candidate: ${distances[currentNodeId]} + ${edge.weight} = ${newDistance}`
          })
          
          // Si la nouvelle distance est plus courte, mettre à jour
          if (newDistance < distances[neighborId]) {
            distances[neighborId] = newDistance
            previous[neighborId] = currentNodeId
            
            // Ajouter le voisin à la file
            queue.push({ node: neighborId, distance: newDistance })
            
            stepsArray.push({
              distances: { ...distances },
              previous: { ...previous },
              visited: [...visited],
              current: currentNodeId,
              queue: [...queue],
              message: `Mise à jour: distance vers ${nodes.find(n => n.id === neighborId)?.label} = ${newDistance}`
            })
          } else {
            stepsArray.push({
              distances: { ...distances },
              previous: { ...previous },
              visited: [...visited],
              current: currentNodeId,
              queue: [...queue],
              message: `Distance vers ${nodes.find(n => n.id === neighborId)?.label} (${newDistance}) n'est pas meilleure que la distance actuelle (${distances[neighborId]}), pas de mise à jour`
            })
          }
        }
      }
      
      setSteps(stepsArray)
    }
    
    generateSteps()
  }, [])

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
  
  // Trouver le chemin le plus court
  const getShortestPath = () => {
    const path = []
    let currentNode: string | null = targetNode
    
    while (currentNode !== null) {
      path.unshift(currentNode)
      currentNode = step.previous[currentNode]
    }
    
    return path
  }
  
  const shortestPath = getShortestPath()

  return (
    <div className="space-y-4 p-4 bg-white dark:bg-slate-800 rounded-lg border border-slate-200 dark:border-slate-700 shadow-sm">
      <div className="min-h-[300px] flex flex-col">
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
                
                // Vérifier si cette arête fait partie du chemin le plus court
                const isOnPath = shortestPath.includes(edge.from) && shortestPath.includes(edge.to) && 
                                Math.abs(shortestPath.indexOf(edge.from) - shortestPath.indexOf(edge.to)) === 1
                
                return (
                  <g key={index}>
                    <line
                      x1={fromX}
                      y1={fromY}
                      x2={toX}
                      y2={toY}
                      stroke={isOnPath ? "#10B981" : "#94A3B8"}
                      strokeWidth={isOnPath ? 3 : 1}
                      markerEnd="url(#arrowhead)"
                    />
                    <text
                      x={(fromX + toX) / 2}
                      y={(fromY + toY) / 2 - 10}
                      textAnchor="middle"
                      className="text-xs fill-slate-600 dark:fill-slate-300"
                    >
                      {edge.weight}
                    </text>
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
              const isOnPath = shortestPath.includes(node.id)
              
              let bgColor = "bg-slate-100 dark:bg-slate-700"
              if (isCurrent) bgColor = "bg-blue-500 text-white"
              else if (isOnPath) bgColor = "bg-green-500 text-white"
              else if (isVisited) bgColor = "bg-purple-500 text-white"
              
              return (
                <div
                  key={node.id}
                  className={`
                    absolute w-12 h-12 rounded-full flex flex-col items-center justify-center font-bold text-sm
                    transition-all duration-300 ease-in-out
                    ${bgColor}
                    ${isCurrent ? 'scale-110 shadow-lg ring-2 ring-blue-300' : ''}
                  `}
                  style={{
                    left: `${x - 24}px`,
                    top: `${y - 24}px`
                  }}
                >
                  <div>{node.label.charAt(0)}</div>
                  <div className="text-xs">{step.distances[node.id] === Infinity ? '∞' : step.distances[node.id]}</div>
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
            <div className="w-4 h-4 bg-purple-500 rounded-full"></div>
            <span>Visité</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-4 h-4 bg-green-500 rounded-full"></div>
            <span>Chemin optimal</span>
          </div>
        </div>
        
        {/* Message d'étape */}
        <div className="p-3 bg-blue-50 dark:bg-blue-900/30 text-blue-800 dark:text-blue-200 rounded-lg text-center">
          {step.message}
        </div>
        
        {/* Distances */}
        <div className="mt-4">
          <h3 className="font-medium mb-2">Distances depuis {nodes.find(n => n.id === startNode)?.label} :</h3>
          <div className="flex flex-wrap gap-2">
            {nodes.map(node => (
              <div 
                key={node.id} 
                className={`px-3 py-1 rounded-full text-sm ${
                  step.visited.includes(node.id) 
                    ? 'bg-purple-100 dark:bg-purple-900/50 text-purple-800 dark:text-purple-200' 
                    : 'bg-slate-100 dark:bg-slate-700 text-slate-800 dark:text-slate-200'
                }`}
              >
                {node.label}: {step.distances[node.id] === Infinity ? '∞' : step.distances[node.id]}
              </div>
            ))}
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