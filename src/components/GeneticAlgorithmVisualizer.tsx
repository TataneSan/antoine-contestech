"use client"
/* eslint-disable react/no-unescaped-entities */
import { useState, useEffect, useRef } from 'react'

type Individual = {
  genes: number[]
  fitness: number
}

type GAStep = {
  population: Individual[]
  generation: number
  best: Individual
  message: string
}

export function GeneticAlgorithmVisualizer() {
  const [targetString, setTargetString] = useState('HELLO')
  const [populationSize, setPopulationSize] = useState(20)
  const [mutationRate, setMutationRate] = useState(0.01)
  const [steps, setSteps] = useState<GAStep[]>([])
  const [currentStep, setCurrentStep] = useState(0)
  const [isPlaying, setIsPlaying] = useState(false)
  const [speed, setSpeed] = useState(500)

  // Fonction pour générer un caractère aléatoire
  const randomChar = () => {
    const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ '
    return chars[Math.floor(Math.random() * chars.length)]
  }

  // Fonction pour créer un individu aléatoire
  const createRandomIndividual = (length: number): Individual => {
    const genes = Array.from({ length }, () => randomChar().charCodeAt(0))
    return { genes, fitness: 0 }
  }

  // Fonction pour calculer le fitness
  const calculateFitness = (individual: Individual, target: number[]): number => {
    let fitness = 0
    for (let i = 0; i < individual.genes.length; i++) {
      if (individual.genes[i] === target[i]) {
        fitness++
      }
    }
    return fitness / target.length
  }

  // Fonction de sélection (tournoi)
  const tournamentSelection = (population: Individual[], tournamentSize: number): Individual => {
    let best = population[Math.floor(Math.random() * population.length)]
    for (let i = 1; i < tournamentSize; i++) {
      const competitor = population[Math.floor(Math.random() * population.length)]
      if (competitor.fitness > best.fitness) {
        best = competitor
      }
    }
    return best
  }

  // Fonction de croisement
  const crossover = (parent1: Individual, parent2: Individual): Individual => {
    const crossoverPoint = Math.floor(Math.random() * parent1.genes.length)
    const childGenes = [
      ...parent1.genes.slice(0, crossoverPoint),
      ...parent2.genes.slice(crossoverPoint)
    ]
    return { genes: childGenes, fitness: 0 }
  }

  // Fonction de mutation
  const mutate = (individual: Individual, mutationRate: number): Individual => {
    const mutatedGenes = individual.genes.map(gene => {
      if (Math.random() < mutationRate) {
        return randomChar().charCodeAt(0)
      }
      return gene
    })
    return { genes: mutatedGenes, fitness: 0 }
  }

  // Fonction pour exécuter l'algorithme génétique
  const runGeneticAlgorithm = () => {
    const target = Array.from(targetString).map(char => char.charCodeAt(0))
    let population: Individual[] = []
    
    // Initialiser la population
    for (let i = 0; i < populationSize; i++) {
      population.push(createRandomIndividual(target.length))
    }
    
    const stepsArray: GAStep[] = []
    let generation = 0
    let bestIndividual = population[0]
    
    // Évaluer la population initiale
    population = population.map(ind => ({
      ...ind,
      fitness: calculateFitness(ind, target)
    }))
    
    bestIndividual = population.reduce((best, current) => 
      current.fitness > best.fitness ? current : best
    )
    
    stepsArray.push({
      population: [...population],
      generation,
      best: { ...bestIndividual },
      message: `Génération ${generation}: Meilleur individu: "${bestIndividual.genes.map(c => String.fromCharCode(c)).join('')}" (fitness: ${(bestIndividual.fitness * 100).toFixed(1)}%)`
    })
    
    // Boucle principale
    while (bestIndividual.fitness < 1.0 && generation < 100) {
      generation++
      
      // Créer une nouvelle population
      const newPopulation: Individual[] = []
      
      // Élitisme: garder le meilleur individu
      newPopulation.push({ ...bestIndividual })
      
      // Générer le reste de la population
      while (newPopulation.length < populationSize) {
        const parent1 = tournamentSelection(population, 3)
        const parent2 = tournamentSelection(population, 3)
        let child = crossover(parent1, parent2)
        child = mutate(child, mutationRate)
        newPopulation.push(child)
      }
      
      // Évaluer la nouvelle population
      population = newPopulation.map(ind => ({
        ...ind,
        fitness: calculateFitness(ind, target)
      }))
      
      // Trouver le meilleur individu
      bestIndividual = population.reduce((best, current) => 
        current.fitness > best.fitness ? current : best
      )
      
      stepsArray.push({
        population: [...population],
        generation,
        best: { ...bestIndividual },
        message: `Génération ${generation}: Meilleur individu: "${bestIndividual.genes.map(c => String.fromCharCode(c)).join('')}" (fitness: ${(bestIndividual.fitness * 100).toFixed(1)}%)`
      })
    }
    
    setSteps(stepsArray)
  }

  // Exécuter l'algorithme quand les paramètres changent
  useEffect(() => {
    runGeneticAlgorithm()
  }, [targetString, populationSize, mutationRate])

  const step = steps[currentStep] || { 
    population: [], 
    generation: 0, 
    best: { genes: [], fitness: 0 }, 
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
      runGeneticAlgorithm()
    }
    setIsPlaying(!isPlaying)
  }
  
  const reset = () => {
    setIsPlaying(false)
    setCurrentStep(0)
    runGeneticAlgorithm()
  }

  if (steps.length === 0) return <div>Chargement...</div>

  return (
    <div className="space-y-4 p-4 bg-white dark:bg-slate-800 rounded-lg border border-slate-200 dark:border-slate-700 shadow-sm">
      <div className="min-h-[400px] flex flex-col">
        <div className="flex-1 flex flex-col items-center justify-center mb-6">
          {/* Visualisation de la population */}
          <div className="w-full max-w-4xl">
            <h3 className="font-medium mb-2">Population (génération {step.generation}) :</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3 max-h-64 overflow-y-auto p-2 border border-slate-200 dark:border-slate-700 rounded">
              {step.population.slice(0, 12).map((individual, index) => (
                <div 
                  key={index} 
                  className={`p-3 rounded ${
                    individual.fitness === step.best.fitness 
                      ? 'bg-green-100 dark:bg-green-900/30 border-2 border-green-500' 
                      : 'bg-slate-100 dark:bg-slate-700'
                  }`}
                >
                  <div className="font-mono text-center">
                    « {individual.genes.map(c => String.fromCharCode(c)).join('')} »
                  </div>
                  <div className="text-sm text-center mt-1">
                    Fitness: {(individual.fitness * 100).toFixed(1)}%
                  </div>
                  {individual.fitness === step.best.fitness && (
                    <div className="text-xs text-green-600 dark:text-green-400 text-center mt-1">
                      Meilleur
                    </div>
                  )}
                </div>
              ))}
              {step.population.length > 12 && (
                <div className="p-3 bg-slate-100 dark:bg-slate-700 rounded text-center">
                  +{step.population.length - 12} autres individus
                </div>
              )}
            </div>
          </div>
          
          {/* Meilleur individu */}
          <div className="mt-6 w-full max-w-2xl">
            <h3 className="font-medium mb-2">Meilleur individu :</h3>
            <div className="p-4 bg-green-50 dark:bg-green-900/20 rounded-lg text-center">
              <div className="text-2xl font-mono font-bold">
                « {step.best.genes.map(c => String.fromCharCode(c)).join('')} »
              </div>
              <div className="mt-2">
                Fitness: <span className="font-bold">{(step.best.fitness * 100).toFixed(1)}%</span>
              </div>
              <div className="text-sm text-slate-600 dark:text-slate-400 mt-1">
                Cible: « {targetString} »
              </div>
            </div>
          </div>
          
          {step.message && (
            <div className="mt-4 p-3 bg-blue-50 dark:bg-blue-900/30 text-blue-800 dark:text-blue-200 rounded-lg text-center max-w-md">
              {step.message}
            </div>
          )}
        </div>
        
        {/* Contrôles */}
        <div className="space-y-3">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
            <div>
              <label className="block text-sm font-medium mb-1">Chaîne cible</label>
              <input
                type="text"
                value={targetString}
                onChange={(e) => setTargetString(e.target.value.toUpperCase())}
                className="w-full px-3 py-2 border border-slate-300 dark:border-slate-600 rounded-md bg-white dark:bg-slate-700 text-slate-900 dark:text-slate-100"
                placeholder="Chaîne à trouver"
              />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">Taille population</label>
              <input
                type="number"
                min="10"
                max="100"
                value={populationSize}
                onChange={(e) => setPopulationSize(parseInt(e.target.value) || 20)}
                className="w-full px-3 py-2 border border-slate-300 dark:border-slate-600 rounded-md bg-white dark:bg-slate-700 text-slate-900 dark:text-slate-100"
              />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">Taux mutation</label>
              <input
                type="number"
                step="0.01"
                min="0"
                max="1"
                value={mutationRate}
                onChange={(e) => setMutationRate(parseFloat(e.target.value) || 0.01)}
                className="w-full px-3 py-2 border border-slate-300 dark:border-slate-600 rounded-md bg-white dark:bg-slate-700 text-slate-900 dark:text-slate-100"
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
            Génération {step.generation} / {steps.length - 1}
          </div>
        </div>
      </div>
    </div>
  )
}
