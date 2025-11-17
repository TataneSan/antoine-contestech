"use client"
import { useState, useEffect } from 'react'

type GridCell = {
  row: number
  col: number
  isWall: boolean
  isStart: boolean
  isEnd: boolean
  isPath: boolean
  isVisited: boolean
  isFrontier: boolean
  f?: number
  g?: number
  h?: number
}

type AStarStep = {
  grid: GridCell[][]
  current: { row: number; col: number } | null
  openSet: { row: number; col: number; f: number }[]
  closedSet: { row: number; col: number }[]
  message: string
}

export function AStarVisualizer() {
  const rows = 8
  const cols = 10
  const startPos = { row: 1, col: 1 }
  const endPos = { row: 6, col: 8 }
  
  const [grid, setGrid] = useState<GridCell[][]>([])
  const [steps, setSteps] = useState<AStarStep[]>([])
  const [currentStep, setCurrentStep] = useState(0)
  const [isPlaying, setIsPlaying] = useState(false)
  const [speed, setSpeed] = useState(500)

  // Initialiser la grille
  useEffect(() => {
    const initialGrid: GridCell[][] = []
    
    for (let r = 0; r < rows; r++) {
      const row: GridCell[] = []
      for (let c = 0; c < cols; c++) {
        row.push({
          row: r,
          col: c,
          isWall: (r === 3 && c >= 2 && c <= 7) || (r === 5 && c >= 3 && c <= 6),
          isStart: r === startPos.row && c === startPos.col,
          isEnd: r === endPos.row && c === endPos.col,
          isPath: false,
          isVisited: false,
          isFrontier: false
        })
      }
      initialGrid.push(row)
    }
    
    setGrid(initialGrid)
    
    // Initial step
    setSteps([{
      grid: initialGrid,
      current: null,
      openSet: [{ ...startPos, f: 0 }],
      closedSet: [],
      message: "Initialisation: point de départ ajouté à l'ensemble ouvert"
    }])
  }, [])

  // Fonction heuristique (distance de Manhattan)
  const heuristic = (a: { row: number; col: number }, b: { row: number; col: number }) => {
    return Math.abs(a.row - b.row) + Math.abs(a.col - b.col)
  }

  // Générer les étapes de l'algorithme A*
  useEffect(() => {
    if (grid.length === 0) return
    
    const generateSteps = () => {
      const stepsArray: AStarStep[] = []
      
      // Copier la grille initiale
      let currentGrid = grid.map(row => row.map(cell => ({ ...cell })))
      
      // Initialisation
      const openSet = [{ ...startPos, f: 0 }]
      const closedSet: { row: number; col: number }[] = []
      const gScore: Record<string, number> = {}
      const fScore: Record<string, number> = {}
      const cameFrom: Record<string, { row: number; col: number }> = {}
      
      gScore[`${startPos.row},${startPos.col}`] = 0
      fScore[`${startPos.row},${startPos.col}`] = heuristic(startPos, endPos)
      
      stepsArray.push({
        grid: currentGrid,
        current: null,
        openSet: [...openSet],
        closedSet: [...closedSet],
        message: "Début de l'algorithme A*"
      })
      
      while (openSet.length > 0) {
        // Trouver le nœud dans openSet avec le plus petit fScore
        openSet.sort((a, b) => (fScore[`${a.row},${a.col}`] || Infinity) - (fScore[`${b.row},${b.col}`] || Infinity))
        const current = openSet[0]
        
        // Marquer le nœud courant comme visité
        currentGrid = currentGrid.map(row => 
          row.map(cell => 
            cell.row === current.row && cell.col === current.col 
              ? { ...cell, isVisited: true } 
              : cell
          )
        )
        
        stepsArray.push({
          grid: currentGrid,
          current: { row: current.row, col: current.col },
          openSet: [...openSet],
          closedSet: [...closedSet],
          message: `Examen du nœud (${current.row}, ${current.col})`
        })
        
        // Vérifier si on a atteint la destination
        if (current.row === endPos.row && current.col === endPos.col) {
          // Reconstruire le chemin
          let pathCurrent: { row: number; col: number; f?: number } = { ...endPos };
          const path = [pathCurrent]
          
          while (cameFrom[`${pathCurrent.row},${pathCurrent.col}`]) {
            pathCurrent = cameFrom[`${pathCurrent.row},${pathCurrent.col}`]
            path.push(pathCurrent)
          }
          
          // Marquer le chemin dans la grille
          currentGrid = currentGrid.map(row => 
            row.map(cell => {
              const isOnPath = path.some(p => p.row === cell.row && p.col === cell.col)
              return isOnPath ? { ...cell, isPath: true } : cell
            })
          )
          
          stepsArray.push({
            grid: currentGrid,
            current: { row: current.row, col: current.col },
            openSet: [...openSet],
            closedSet: [...closedSet],
            message: "Chemin trouvé !"
          })
          
          break
        }
        
        // Retirer le nœud courant de openSet et l'ajouter à closedSet
        openSet.shift()
        closedSet.push({ row: current.row, col: current.col })
        
        // Marquer le nœud comme fermé dans la grille
        currentGrid = currentGrid.map(row => 
          row.map(cell => 
            cell.row === current.row && cell.col === current.col 
              ? { ...cell, isVisited: true } 
              : cell
          )
        )
        
        // Explorer les voisins
        const neighbors = [
          { row: current.row - 1, col: current.col }, // Haut
          { row: current.row + 1, col: current.col }, // Bas
          { row: current.row, col: current.col - 1 }, // Gauche
          { row: current.row, col: current.col + 1 }  // Droite
        ]
        
        for (const neighbor of neighbors) {
          // Vérifier si le voisin est dans les limites de la grille
          if (neighbor.row < 0 || neighbor.row >= rows || neighbor.col < 0 || neighbor.col >= cols) {
            continue
          }
          
          // Vérifier si le voisin est un mur
          const neighborCell = currentGrid[neighbor.row][neighbor.col]
          if (neighborCell.isWall) {
            continue
          }
          
          // Vérifier si le voisin est dans closedSet
          if (closedSet.some(c => c.row === neighbor.row && c.col === neighbor.col)) {
            continue
          }
          
          // Calculer le gScore tentatif
          const tentativeGScore = (gScore[`${current.row},${current.col}`] || 0) + 1
          
          // Vérifier si ce chemin est meilleur
          const neighborKey = `${neighbor.row},${neighbor.col}`
          if (!openSet.some(node => node.row === neighbor.row && node.col === neighbor.col)) {
            // Ajouter le voisin à openSet
            openSet.push({ ...neighbor, f: 0 }) // f sera mis à jour plus tard
          } else if (tentativeGScore >= (gScore[neighborKey] || Infinity)) {
            continue
          }
          
          // C'est le meilleur chemin jusqu'ici, enregistrer
          cameFrom[neighborKey] = { row: current.row, col: current.col }
          gScore[neighborKey] = tentativeGScore
          fScore[neighborKey] = tentativeGScore + heuristic(neighbor, endPos)
          
          // Mettre à jour le f dans openSet
          const index = openSet.findIndex(node => node.row === neighbor.row && node.col === neighbor.col)
          if (index !== -1) {
            openSet[index].f = fScore[neighborKey]
          }
          
          // Marquer le voisin comme frontière
          currentGrid = currentGrid.map(row => 
            row.map(cell => 
              cell.row === neighbor.row && cell.col === neighbor.col 
                ? { ...cell, isFrontier: true } 
                : cell
            )
          )
          
          stepsArray.push({
            grid: currentGrid,
            current: { row: current.row, col: current.col },
            openSet: [...openSet],
            closedSet: [...closedSet],
            message: `Voisin (${neighbor.row}, ${neighbor.col}) ajouté à l'ensemble ouvert`
          })
        }
      }
      
      if (openSet.length === 0) {
        stepsArray.push({
          grid: currentGrid,
          current: null,
          openSet: [],
          closedSet: [...closedSet],
          message: "Pas de chemin trouvé"
        })
      }
      
      setSteps(stepsArray)
    }
    
    generateSteps()
  }, [grid])

  const step = steps[currentStep] || { 
    grid: grid.map(row => row.map(cell => ({ ...cell }))), 
    current: null, 
    openSet: [], 
    closedSet: [], 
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
      <div className="min-h-[400px] flex flex-col">
        <div className="flex-1 flex items-center justify-center mb-4">
          {/* Visualisation de la grille */}
          <div className="grid grid-cols-10 gap-1">
            {step.grid.map((row, rowIndex) => 
              row.map((cell, colIndex) => {
                let bgColor = "bg-slate-100 dark:bg-slate-700"
                
                if (cell.isWall) bgColor = "bg-gray-800"
                else if (cell.isStart) bgColor = "bg-green-500"
                else if (cell.isEnd) bgColor = "bg-red-500"
                else if (step.current && step.current.row === rowIndex && step.current.col === colIndex) bgColor = "bg-blue-500"
                else if (cell.isPath) bgColor = "bg-yellow-400"
                else if (cell.isVisited) bgColor = "bg-purple-500"
                else if (cell.isFrontier) bgColor = "bg-cyan-500"
                
                return (
                  <div
                    key={`${rowIndex}-${colIndex}`}
                    className={`
                      w-8 h-8 flex items-center justify-center font-bold text-xs
                      transition-all duration-300 ease-in-out
                      ${bgColor}
                      ${cell.isStart || cell.isEnd ? 'text-white' : 'text-slate-800 dark:text-slate-200'}
                      ${step.current && step.current.row === rowIndex && step.current.col === colIndex ? 'scale-110 shadow-lg ring-2 ring-blue-300' : ''}
                    `}
                  >
                    {cell.isStart ? 'S' : cell.isEnd ? 'E' : ''}
                  </div>
                )
              })
            )}
          </div>
        </div>
        
        {/* Légende */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3 text-sm mb-4">
          <div className="flex items-center gap-2">
            <div className="w-4 h-4 bg-slate-100 dark:bg-slate-700 rounded"></div>
            <span>Accessible</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-4 h-4 bg-gray-800 rounded"></div>
            <span>Mur</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-4 h-4 bg-green-500 rounded"></div>
            <span>Départ</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-4 h-4 bg-red-500 rounded"></div>
            <span>Arrivée</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-4 h-4 bg-blue-500 rounded"></div>
            <span>En cours</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-4 h-4 bg-purple-500 rounded"></div>
            <span>Visité</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-4 h-4 bg-cyan-500 rounded"></div>
            <span>Frontière</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-4 h-4 bg-yellow-400 rounded"></div>
            <span>Chemin</span>
          </div>
        </div>
        
        {/* Message d'étape */}
        <div className="p-3 bg-blue-50 dark:bg-blue-900/30 text-blue-800 dark:text-blue-200 rounded-lg text-center">
          {step.message}
        </div>
        
        {/* Ensemble ouvert et fermé */}
        <div className="mt-4 grid grid-cols-2 gap-4">
          <div>
            <h3 className="font-medium mb-2">Ensemble ouvert (à explorer) :</h3>
            <div className="flex flex-wrap gap-1">
              {step.openSet.slice(0, 10).map((node, index) => (
                <div 
                  key={index} 
                  className="px-2 py-1 bg-cyan-100 dark:bg-cyan-900/50 text-cyan-800 dark:text-cyan-200 rounded text-xs"
                >
                  ({node.row}, {node.col})
                </div>
              ))}
              {step.openSet.length > 10 && (
                <div className="px-2 py-1 bg-slate-100 dark:bg-slate-700 rounded text-xs">
                  +{step.openSet.length - 10} autres
                </div>
              )}
              {step.openSet.length === 0 && (
                <div className="text-slate-500 dark:text-slate-400 italic">
                  Vide
                </div>
              )}
            </div>
          </div>
          <div>
            <h3 className="font-medium mb-2">Ensemble fermé (exploré) :</h3>
            <div className="flex flex-wrap gap-1">
              {step.closedSet.slice(0, 10).map((node, index) => (
                <div 
                  key={index} 
                  className="px-2 py-1 bg-purple-100 dark:bg-purple-900/50 text-purple-800 dark:text-purple-200 rounded text-xs"
                >
                  ({node.row}, {node.col})
                </div>
              ))}
              {step.closedSet.length > 10 && (
                <div className="px-2 py-1 bg-slate-100 dark:bg-slate-700 rounded text-xs">
                  +{step.closedSet.length - 10} autres
                </div>
              )}
              {step.closedSet.length === 0 && (
                <div className="text-slate-500 dark:text-slate-400 italic">
                  Vide
                </div>
              )}
            </div>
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