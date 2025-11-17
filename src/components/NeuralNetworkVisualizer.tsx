"use client"
import { useState, useEffect, useRef } from 'react'
import * as tf from '@tensorflow/tfjs'

type Neuron = {
  id: string
  value: number
  bias: number
  weights: Record<string, number>
}

type Layer = {
  id: string
  neurons: Neuron[]
}

type NetworkStep = {
  layers: Layer[]
  activations: Record<string, number>
  weights: Record<string, number>
  message: string
  focusNeuronId?: string
  focusPhase?: 'sum' | 'activation'
  focusEdges?: string[]
  preActivations?: Record<string, number>
}

export function NeuralNetworkVisualizer() {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const [inputValues, setInputValues] = useState<[number, number]>([0.5, 0.3])
  const [steps, setSteps] = useState<NetworkStep[]>([])
  const [currentStep, setCurrentStep] = useState(0)
  const [isPlaying, setIsPlaying] = useState(false)
  const [speed, setSpeed] = useState(1000)
  const [operation, setOperation] = useState<'forward' | 'xor'>('forward')

  // Initialiser le réseau
  useEffect(() => {
    const initNetwork = () => {
      // Créer un réseau : 2 entrées -> 3 cachées -> 1 sortie
      const layers: Layer[] = [
        {
          id: 'input',
          neurons: [
            { id: 'i1', value: 0, bias: 0, weights: {} },
            { id: 'i2', value: 0, bias: 0, weights: {} }
          ]
        },
        {
          id: 'hidden',
          neurons: [
            { id: 'h1', value: 0, bias: 0.1, weights: { 'i1': 0.7, 'i2': 0.2 } },
            { id: 'h2', value: 0, bias: -0.2, weights: { 'i1': -0.4, 'i2': 0.9 } },
            { id: 'h3', value: 0, bias: 0.05, weights: { 'i1': 0.3, 'i2': -0.6 } }
          ]
        },
        {
          id: 'output',
          neurons: [
            { id: 'o1', value: 0, bias: 0.2, weights: { 'h1': 0.6, 'h2': -0.5, 'h3': 0.4 } }
          ]
        }
      ]

      // Initial step
      setSteps([{
        layers,
        activations: {},
        weights: {
          'i1->h1': 0.7, 'i2->h1': 0.2,
          'i1->h2': -0.4, 'i2->h2': 0.9,
          'i1->h3': 0.3, 'i2->h3': -0.6,
          'h1->o1': 0.6, 'h2->o1': -0.5, 'h3->o1': 0.4
        },
        message: "Réseau de neurones initialisé",
        preActivations: {}
      }])
    }
    
    initNetwork()
  }, [])

  // Fonction d'activation (sigmoid)
  const sigmoid = (x: number) => {
    return 1 / (1 + Math.exp(-x))
  }

  // Propagation avant
  const forwardPass = (layers: Layer[], inputs: [number, number]) => {
    const stepsArray: NetworkStep[] = []
    let currentLayers = JSON.parse(JSON.stringify(layers)) as Layer[]
    const activations: Record<string, number> = {}
    const preActs: Record<string, number> = {}

    // helper pour générer la map des poids entre deux couches
    const currentWeights: Record<string, number> = {}
    for (let li = 1; li < currentLayers.length; li++) {
      const prev = currentLayers[li - 1]
      const cur = currentLayers[li]
      for (const n of cur.neurons) {
        for (const pn of prev.neurons) {
          if (Object.prototype.hasOwnProperty.call(n.weights || {}, pn.id)) {
            currentWeights[`${pn.id}->${n.id}`] = n.weights[pn.id]
          }
        }
      }
    }
    
    // Définir les valeurs d'entrée
    currentLayers[0].neurons[0].value = inputs[0]
    currentLayers[0].neurons[1].value = inputs[1]
    activations['i1'] = inputs[0]
    activations['i2'] = inputs[1]
    
    stepsArray.push({
      layers: JSON.parse(JSON.stringify(currentLayers)),
      activations: { ...activations },
      weights: { ...currentWeights },
      message: `Entrées: i1=${inputs[0]}, i2=${inputs[1]}`,
      preActivations: { ...preActs }
    })
    
    // Calculer les valeurs des neurones cachés
    for (let i = 1; i < currentLayers.length; i++) {
      const layer = currentLayers[i]
      
      for (const neuron of layer.neurons) {
        let sum = neuron.bias
        
        // Calculer la somme pondérée des entrées
        for (const prevNeuron of currentLayers[i-1].neurons) {
          const weight = neuron.weights[prevNeuron.id] || 0
          sum += prevNeuron.value * weight
        }
        
        // Étape de somme pondérée (z)
        preActs[neuron.id] = sum
        const terms: string[] = []
        for (const prevNeuron of currentLayers[i-1].neurons) {
          const w = neuron.weights[prevNeuron.id] || 0
          const x = prevNeuron.value
          terms.push(`${(w >= 0 ? '+' : '')}${w.toFixed(2)}×${prevNeuron.id}(${x.toFixed(2)})`)
        }
        const biasTerm = `${(neuron.bias >= 0 ? '+' : '')}${neuron.bias.toFixed(2)}`
        const prevIds = currentLayers[i-1].neurons.map(n => n.id)
        stepsArray.push({
          layers: JSON.parse(JSON.stringify(currentLayers)),
          activations: { ...activations },
          weights: { ...currentWeights },
          message: `Somme pour ${neuron.id}: z = ${terms.join(' ')} ${biasTerm} = ${sum.toFixed(3)}`,
          focusNeuronId: neuron.id,
          focusPhase: 'sum',
          focusEdges: prevIds.map(pid => `${pid}->${neuron.id}`),
          preActivations: { ...preActs }
        })

        // Étape d'activation σ(z)
        neuron.value = sigmoid(sum)
        activations[neuron.id] = neuron.value
        stepsArray.push({
          layers: JSON.parse(JSON.stringify(currentLayers)),
          activations: { ...activations },
          weights: { ...currentWeights },
          message: `Activation de ${neuron.id}: σ(z) = ${neuron.value.toFixed(3)}`,
          focusNeuronId: neuron.id,
          focusPhase: 'activation',
          focusEdges: prevIds.map(pid => `${pid}->${neuron.id}`),
          preActivations: { ...preActs }
        })
      }
    }
    
    return stepsArray
  }

  // Entraîner le réseau pour la fonction XOR
  const trainXOR = async () => {
    // Créer un modèle TensorFlow.js simple
    const model = tf.sequential({
      layers: [
        tf.layers.dense({inputShape: [2], units: 4, activation: 'sigmoid'}),
        tf.layers.dense({units: 1, activation: 'sigmoid'})
      ]
    })
    
    // Compiler le modèle
    model.compile({
      optimizer: 'adam',
      loss: 'binaryCrossentropy',
      metrics: ['accuracy']
    })
    
    // Données d'entraînement pour XOR
    const xs = tf.tensor2d([
      [0, 0],
      [0, 1],
      [1, 0],
      [1, 1]
    ])
    
    const ys = tf.tensor2d([
      [0],
      [1],
      [1],
      [0]
    ])
    
    // Entraîner le modèle
    await model.fit(xs, ys, {
      epochs: 300,
      verbose: 0
    })
    
    // Générer les étapes pour visualiser les prédictions
    const stepsArray: NetworkStep[] = []
    const testData = [[0, 0], [0, 1], [1, 0], [1, 1]]
    
    for (const [i1, i2] of testData) {
      const input = tf.tensor2d([[i1, i2]])
      const prediction = model.predict(input) as tf.Tensor
      const result = await prediction.data()
      
      stepsArray.push({
        layers: [
          {
            id: 'input',
            neurons: [
              { id: 'i1', value: i1, bias: 0, weights: {} },
              { id: 'i2', value: i2, bias: 0, weights: {} }
            ]
          },
          {
            id: 'output',
            neurons: [
              { id: 'o1', value: result[0], bias: 0, weights: {} }
            ]
          }
        ],
        activations: { 'i1': i1, 'i2': i2, 'o1': result[0] },
        weights: {},
        message: `XOR(${i1}, ${i2}) = ${result[0].toFixed(3)}`
      })
      
      input.dispose()
      prediction.dispose()
    }
    
    model.dispose()
    xs.dispose()
    ys.dispose()
    
    return stepsArray
  }

  // Générer les étapes selon l'opération sélectionnée
  useEffect(() => {
    // Attendre que le réseau initial soit prêt
    if (steps.length === 0) return

    const generateSteps = async () => {
      if (operation === 'forward') {
        const forwardSteps = forwardPass(steps[0].layers, inputValues)
        setSteps(forwardSteps)
      } else {
        const xorSteps = await trainXOR()
        setSteps(xorSteps)
      }
    }

    generateSteps()
  }, [inputValues, operation, steps.length])

  // Toujours ramener le curseur au début quand on régénère des étapes
  useEffect(() => {
    setCurrentStep(0)
    setIsPlaying(false)
  }, [steps])

  const step = steps[currentStep] || { 
    layers: [], 
    activations: {}, 
    weights: {}, 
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

  // Dessiner le réseau de neurones
  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    
    const ctx = canvas.getContext('2d')
    if (!ctx) return
    
    // Gérer la densité de pixels pour un rendu net
    const dpr = Math.max(1, Math.floor(window.devicePixelRatio || 1))
    const cssWidth = canvas.clientWidth || 700
    const cssHeight = canvas.clientHeight || 320
    if (canvas.width !== cssWidth * dpr || canvas.height !== cssHeight * dpr) {
      canvas.width = cssWidth * dpr
      canvas.height = cssHeight * dpr
    }
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0)

    const width = cssWidth
    const height = cssHeight
    
    // Effacer le canvas
    ctx.clearRect(0, 0, width, height)
    // Calculer les positions propres par couche/neuron
    const marginX = 60
    const marginY = 30
    const radius = 18
    const layersCount = step.layers.length
    const layerGap = layersCount > 1 ? (width - marginX * 2) / (layersCount - 1) : 0
    const pos: Record<string, { x: number, y: number, layerIndex: number, neuronIndex: number }> = {}

    step.layers.forEach((layer, layerIndex) => {
      const n = Math.max(1, layer.neurons.length)
      const availableHeight = height - marginY * 2
      const gap = n > 1 ? availableHeight / (n - 1) : 0
      const baseX = marginX + layerIndex * layerGap
      layer.neurons.forEach((neuron, neuronIndex) => {
        const y = n > 1 ? marginY + neuronIndex * gap : height / 2
        pos[neuron.id] = { x: baseX, y, layerIndex, neuronIndex }
      })
    })

    // Trouver le poids absolu max pour normaliser épaisseur/couleur
    let maxAbsWeight = 0
    step.layers.forEach((layer) => {
      layer.neurons.forEach((neuron) => {
        for (const k in neuron.weights) {
          maxAbsWeight = Math.max(maxAbsWeight, Math.abs(neuron.weights[k]))
        }
      })
    })
    maxAbsWeight = Math.max(maxAbsWeight, 1)

    // Déterminer si une mise en avant est active
    const focusedNeuron = step.focusNeuronId
    const focusedEdges = new Set(step.focusEdges || [])

    // Dessiner les connexions (courbes lissées + épaisseur selon poids)
    if (layersCount > 1) {
      for (let i = 0; i < layersCount - 1; i++) {
        const layer1 = step.layers[i]
        const layer2 = step.layers[i + 1]

        for (const n1 of layer1.neurons) {
          for (const n2 of layer2.neurons) {
            const p1 = pos[n1.id]
            const p2 = pos[n2.id]
            if (!p1 || !p2) continue

            const hasWeight = Object.prototype.hasOwnProperty.call(n2.weights || {}, n1.id)
            const w = hasWeight ? (n2.weights[n1.id] ?? 0) : 0
            const norm = Math.min(1, Math.abs(w) / maxAbsWeight)
            const edgeId = `${n1.id}->${n2.id}`
            const isFocused = focusedEdges.has(edgeId)
            const baseAlpha = isFocused ? 0.85 : 0.18
            const colorPos = `rgba(59, 130, 246, ${baseAlpha + 0.5 * norm})` // bleu
            const colorNeg = `rgba(239, 68, 68, ${baseAlpha + 0.5 * norm})` // rouge
            if (!hasWeight) continue
            ctx.strokeStyle = w >= 0 ? colorPos : colorNeg
            ctx.lineWidth = (isFocused ? 2 : 1) + 2.5 * norm
            ctx.lineCap = 'round'

            // Courbe de Bézier douce
            const cp1x = p1.x + Math.max(30, layerGap * 0.35)
            const cp1y = p1.y
            const cp2x = p2.x - Math.max(30, layerGap * 0.35)
            const cp2y = p2.y
            ctx.beginPath()
            ctx.moveTo(p1.x + radius, p1.y)
            ctx.bezierCurveTo(cp1x, cp1y, cp2x, cp2y, p2.x - radius, p2.y)
            ctx.stroke()

            // Flèche de direction
            const endX = p2.x - radius
            const endY = p2.y
            const prevX = cp2x
            const prevY = cp2y
            const ang = Math.atan2(endY - prevY, endX - prevX)
            const ah = 6
            ctx.beginPath()
            ctx.moveTo(endX, endY)
            ctx.lineTo(endX - ah * Math.cos(ang - Math.PI / 6), endY - ah * Math.sin(ang - Math.PI / 6))
            ctx.lineTo(endX - ah * Math.cos(ang + Math.PI / 6), endY - ah * Math.sin(ang + Math.PI / 6))
            ctx.closePath()
            ctx.fillStyle = w >= 0 ? colorPos : colorNeg
            ctx.fill()

            // Afficher un poids discret et lisible (accentué si focus)
            if (hasWeight && w !== 0) {
              const midX = (p1.x + p2.x) / 2
              const midY = (p1.y + p2.y) / 2 - 8
              ctx.fillStyle = isFocused ? '#0f172a' : '#94A3B3'
              ctx.font = '10px ui-monospace, SFMono-Regular, Menlo, monospace'
              ctx.textAlign = 'center'
              ctx.fillText(w.toFixed(1), midX, midY)
            }
          }
        }
      }
    }

    // Dessiner les neurones (positionnés et stylés proprement)
    step.layers.forEach((layer, layerIndex) => {
      // Label de couche (FR)
      const lx = marginX + layerIndex * layerGap
      ctx.fillStyle = '#64748B'
      ctx.font = '12px Inter, system-ui, -apple-system, Segoe UI, Roboto, Ubuntu, Cantarell, Noto Sans, sans-serif'
      ctx.textAlign = 'center'
      const layerLabel = layer.id === 'input' ? 'Entrée' : (layer.id === 'hidden' ? 'Cachée' : 'Sortie')
      ctx.fillText(layerLabel, lx, 14)

      layer.neurons.forEach((neuron, neuronIndex) => {
        const p = pos[neuron.id]
        if (!p) return

        const activation = Math.max(0, Math.min(1, step.activations[neuron.id] ?? 0))
        const isFocusedNeuron = focusedNeuron === neuron.id
        // Palette HSL agréable: du bleu-gris vers cyan/vert selon activation
        const hue = 200 - activation * 120 // 200 -> 80
        const sat = 70
        const light = 35 + activation * 15

        // Ombre légère
        ctx.save()
        ctx.shadowColor = 'rgba(0,0,0,0.15)'
        ctx.shadowBlur = 6
        ctx.shadowOffsetY = 2

        // Disque
        ctx.beginPath()
        ctx.fillStyle = `hsl(${hue}deg ${sat}% ${light}%)`
        ctx.arc(p.x, p.y, radius, 0, 2 * Math.PI)
        ctx.fill()
        ctx.restore()

        // Bordure
        ctx.strokeStyle = isFocusedNeuron ? '#0f172a' : '#334155'
        ctx.lineWidth = isFocusedNeuron ? 2 : 1.5
        ctx.stroke()

        // ID court du neurone
        ctx.fillStyle = '#ffffff'
        ctx.font = '11px ui-monospace, SFMono-Regular, Menlo, monospace'
        ctx.textAlign = 'center'
        ctx.fillText(neuron.id, p.x, p.y + 4)

        // Activation sous le neurone
        ctx.fillStyle = '#0f172a'
        ctx.font = '10px ui-monospace, SFMono-Regular, Menlo, monospace'
        ctx.fillText(activation.toFixed(2), p.x, p.y + radius + 14)

        // Si neurone focalisé, afficher z ou σ(z) au-dessus
        if (isFocusedNeuron) {
          const z = step.preActivations?.[neuron.id]
          if (typeof z === 'number') {
            ctx.fillStyle = '#0f172a'
            ctx.font = '11px ui-monospace, SFMono-Regular, Menlo, monospace'
            const label = step.focusPhase === 'sum' ? `z=${z.toFixed(3)}` : `σ(z)=${(1/(1+Math.exp(-z))).toFixed(3)}`
            ctx.fillText(label, p.x, p.y - radius - 8)
          }
        }
      })
    })
  }, [step])

  if (steps.length === 0) return <div>Chargement...</div>

  return (
    <div className="space-y-4 p-4 bg-white dark:bg-slate-800 rounded-lg border border-slate-200 dark:border-slate-700 shadow-sm">
      <div className="min-h-[400px] flex flex-col">
        <div className="flex-1 flex flex-col items-center justify-center mb-6">
          {/* Visualisation du réseau */}
          <div className="relative w-full h-64 mb-6">
            <canvas 
              ref={canvasRef} 
              width={500} 
              height={300}
              className="w-full h-full border border-slate-200 dark:border-slate-700 rounded"
            />
            <div className="absolute top-2 right-2 text-[11px] bg-white/85 dark:bg-slate-800/80 backdrop-blur px-2 py-1 rounded border border-slate-200 dark:border-slate-700 flex gap-3">
              <div className="flex items-center gap-1"><span className="inline-block w-3 h-1 rounded bg-blue-500" /> poids +</div>
              <div className="flex items-center gap-1"><span className="inline-block w-3 h-1 rounded bg-red-500" /> poids -</div>
            </div>
          </div>
          
          {step.message && (
            <div className="p-3 bg-blue-50 dark:bg-blue-900/30 text-blue-800 dark:text-blue-200 rounded-lg text-center max-w-md">
              {step.message}
            </div>
          )}
          
          {/* Valeurs d'activation */}
          {Object.keys(step.activations).length > 0 && (
            <div className="mt-4 w-full max-w-2xl">
              <h3 className="font-medium mb-2">Activations des neurones :</h3>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-2">
                {Object.entries(step.activations).map(([neuronId, activation]) => (
                  <div 
                    key={neuronId} 
                    className="flex items-center justify-between p-2 bg-slate-100 dark:bg-slate-700 rounded"
                  >
                    <span className="font-mono">{neuronId}</span>
                    <span className="font-mono font-bold text-blue-600 dark:text-blue-400">
                      {activation.toFixed(3)}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
        
        {/* Contrôles */}
        <div className="space-y-3">
          <div className="flex gap-3 items-center justify-center">
            <button 
              className={`px-4 py-2 rounded-md transition-colors ${
                operation === 'forward' 
                  ? 'bg-blue-500 text-white' 
                  : 'bg-slate-100 dark:bg-slate-700 hover:bg-slate-200 dark:hover:bg-slate-600'
              }`}
              onClick={() => setOperation('forward')}
            >
              Propagation avant
            </button>
            <button 
              className={`px-4 py-2 rounded-md transition-colors ${
                operation === 'xor' 
                  ? 'bg-blue-500 text-white' 
                  : 'bg-slate-100 dark:bg-slate-700 hover:bg-slate-200 dark:hover:bg-slate-600'
              }`}
              onClick={() => setOperation('xor')}
            >
              Entraîner XOR
            </button>
          </div>
          
          {operation === 'forward' && (
            <div className="flex gap-2">
              <input
                type="number"
                step="0.1"
                min="0"
                max="1"
                value={inputValues[0]}
                onChange={(e) => setInputValues([parseFloat(e.target.value) || 0, inputValues[1]])}
                className="flex-1 px-3 py-2 border border-slate-300 dark:border-slate-600 rounded-md bg-white dark:bg-slate-700 text-slate-900 dark:text-slate-100"
                placeholder="Entrée 1"
              />
              <input
                type="number"
                step="0.1"
                min="0"
                max="1"
                value={inputValues[1]}
                onChange={(e) => setInputValues([inputValues[0], parseFloat(e.target.value) || 0])}
                className="flex-1 px-3 py-2 border border-slate-300 dark:border-slate-600 rounded-md bg-white dark:bg-slate-700 text-slate-900 dark:text-slate-100"
                placeholder="Entrée 2"
              />
              <button
                className="px-4 py-2 bg-blue-500 hover:bg-blue-600 text-white rounded-md transition-colors"
                onClick={reset}
              >
                Actualiser
              </button>
            </div>
          )}
          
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
