"use client"
import { useState, useEffect } from 'react'

export function SortingVisualizer({ algorithm }: { algorithm: 'bubble' | 'selection' | 'insertion' }) {
  const [array, setArray] = useState<number[]>([64, 34, 25, 12, 22, 11, 90])
  const [comparing, setComparing] = useState<[number, number] | null>(null)
  const [swapping, setSwapping] = useState<[number, number] | null>(null)
  const [sorted, setSorted] = useState<number[]>([])
  const [isSorting, setIsSorting] = useState(false)
  const [speed, setSpeed] = useState(500)

  // Generate new random array
  const generateArray = () => {
    const newArray = Array.from({ length: 7 }, () => Math.floor(Math.random() * 90) + 10)
    setArray(newArray)
    setSorted([])
    setComparing(null)
    setSwapping(null)
  }

  // Sleep function for animation
  const sleep = (ms: number) => new Promise(resolve => setTimeout(resolve, ms))

  // Bubble Sort Algorithm
  const bubbleSort = async () => {
    const arr = [...array]
    const n = arr.length
    for (let i = 0; i < n - 1; i++) {
      for (let j = 0; j < n - i - 1; j++) {
        setComparing([j, j + 1])
        await sleep(speed)
        
        if (arr[j] > arr[j + 1]) {
          setSwapping([j, j + 1])
          await sleep(speed)
          
          // Swap elements
          const temp = arr[j]
          arr[j] = arr[j + 1]
          arr[j + 1] = temp
          setArray([...arr])
          await sleep(speed)
        }
        
        setComparing(null)
        setSwapping(null)
      }
      setSorted(prev => [...prev, n - i - 1])
    }
    setSorted(Array.from({ length: n }, (_, i) => i))
  }

  // Selection Sort Algorithm
  const selectionSort = async () => {
    const arr = [...array]
    const n = arr.length
    for (let i = 0; i < n - 1; i++) {
      let minIdx = i
      for (let j = i + 1; j < n; j++) {
        setComparing([minIdx, j])
        await sleep(speed)
        
        if (arr[j] < arr[minIdx]) {
          minIdx = j
        }
        
        setComparing(null)
      }
      
      if (minIdx !== i) {
        setSwapping([i, minIdx])
        await sleep(speed)
        
        // Swap elements
        const temp = arr[i]
        arr[i] = arr[minIdx]
        arr[minIdx] = temp
        setArray([...arr])
        await sleep(speed)
      }
      
      setSwapping(null)
      setSorted(prev => [...prev, i])
    }
    setSorted(Array.from({ length: n }, (_, i) => i))
  }

  // Insertion Sort Algorithm
  const insertionSort = async () => {
    const arr = [...array]
    const n = arr.length
    for (let i = 1; i < n; i++) {
      let key = arr[i]
      let j = i - 1
      
      while (j >= 0 && arr[j] > key) {
        setComparing([j, j + 1])
        await sleep(speed)
        
        arr[j + 1] = arr[j]
        setArray([...arr])
        await sleep(speed)
        
        j = j - 1
      }
      
      arr[j + 1] = key
      setArray([...arr])
      await sleep(speed)
      
      setComparing(null)
      setSorted(prev => [...prev, i])
    }
    setSorted(Array.from({ length: n }, (_, i) => i))
  }

  // Start sorting
  const startSorting = async () => {
    if (isSorting) return
    setIsSorting(true)
    setSorted([])
    
    switch (algorithm) {
      case 'bubble':
        await bubbleSort()
        break
      case 'selection':
        await selectionSort()
        break
      case 'insertion':
        await insertionSort()
        break
    }
    
    setIsSorting(false)
  }

  // Reset visualization
  const reset = () => {
    generateArray()
    setIsSorting(false)
  }

  // Initialize with random array
  useEffect(() => {
    generateArray()
  }, [])

  const getBarColor = (index: number) => {
    if (sorted.includes(index)) return 'bg-green-500'
    if (comparing && comparing.includes(index)) return 'bg-yellow-500'
    if (swapping && swapping.includes(index)) return 'bg-red-500'
    return 'bg-blue-500'
  }

  const getAlgorithmName = () => {
    switch (algorithm) {
      case 'bubble': return 'Tri à bulles'
      case 'selection': return 'Tri par sélection'
      case 'insertion': return 'Tri par insertion'
      default: return ''
    }
  }

  const getAlgorithmDescription = () => {
    switch (algorithm) {
      case 'bubble':
        return "Le tri à bulles compare les éléments adjacents et les échange s'ils sont dans le mauvais ordre."
      case 'selection':
        return 'Le tri par sélection trouve le plus petit élément et le place au début du tableau.'
      case 'insertion':
        return 'Le tri par insertion construit le tableau trié un élément à la fois.'
      default:
        return ''
    }
  }

  return (
    <div className="space-y-6 p-4 bg-white dark:bg-slate-800 rounded-lg border border-slate-200 dark:border-slate-700 shadow-sm">
      <div className="text-center">
        <h3 className="text-xl font-semibold mb-2">{getAlgorithmName()}</h3>
        <p className="text-sm text-slate-600 dark:text-slate-400 mb-4">
          {getAlgorithmDescription()}
        </p>
      </div>
      
      <div className="flex flex-col items-center gap-4">
        <div className="flex items-end justify-center gap-1 h-40 w-full">
          {array.map((value, index) => (
            <div
              key={index}
              className={`flex flex-col items-center transition-all duration-300 ${getBarColor(index)}`}
              style={{
                height: `${value}%`,
                width: '40px'
              }}
            >
              <div className="text-xs text-slate-800 dark:text-slate-200 mt-1">
                {value}
              </div>
            </div>
          ))}
        </div>
        
        <div className="flex gap-3">
          <button
            className="px-4 py-2 bg-blue-500 text-white rounded-md hover:bg-blue-600 disabled:opacity-50 transition-colors"
            onClick={startSorting}
            disabled={isSorting}
          >
            {isSorting ? 'Tri en cours...' : 'Démarrer'}
          </button>
          <button
            className="px-4 py-2 bg-slate-100 dark:bg-slate-700 hover:bg-slate-200 dark:hover:bg-slate-600 rounded-md transition-colors"
            onClick={generateArray}
            disabled={isSorting}
          >
            Nouveau tableau
          </button>
          <button
            className="px-4 py-2 bg-slate-100 dark:bg-slate-700 hover:bg-slate-200 dark:hover:bg-slate-600 rounded-md transition-colors"
            onClick={reset}
            disabled={isSorting}
          >
            Réinitialiser
          </button>
        </div>
        
        <div className="flex items-center gap-3">
          <span className="text-sm text-slate-600 dark:text-slate-400">Vitesse:</span>
          <input
            type="range"
            min="100"
            max="1000"
            step="100"
            value={speed}
            onChange={(e) => setSpeed(Number(e.target.value))}
            className="w-32"
            disabled={isSorting}
          />
          <span className="text-sm text-slate-600 dark:text-slate-400">
            {1000 - speed + 100}ms
          </span>
        </div>
      </div>
      
      <div className="flex flex-wrap gap-4 justify-center text-sm">
        <div className="flex items-center gap-2">
          <div className="w-4 h-4 bg-blue-500 rounded"></div>
          <span>Normal</span>
        </div>
        <div className="flex items-center gap-2">
          <div className="w-4 h-4 bg-yellow-500 rounded"></div>
          <span>Comparaison</span>
        </div>
        <div className="flex items-center gap-2">
          <div className="w-4 h-4 bg-red-500 rounded"></div>
          <span>Échange</span>
        </div>
        <div className="flex items-center gap-2">
          <div className="w-4 h-4 bg-green-500 rounded"></div>
          <span>Trié</span>
        </div>
      </div>
    </div>
  )
}