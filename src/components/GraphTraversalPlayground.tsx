"use client"

import { useEffect, useMemo, useState } from "react"

type Node = {
  id: string
  label: string
}

type GraphScenario = {
  id: string
  label: string
  description: string
  start: string
  nodes: Node[]
  adjacency: Record<string, string[]>
}

type Algorithm = "bfs" | "dfs"

type Step = {
  title: string
  explanation: string
  visited: string[]
  frontier: string[]
  discovered: string[]
  active?: string
  highlightEdge?: [string, string]
}

type Layout = Record<string, { x: number; y: number }>

type ScenarioSnapshot = {
  scenario: GraphScenario
  algorithm: Algorithm
  steps: Step[]
}

const scenarios: GraphScenario[] = [
  {
    id: "livraison",
    label: "Livraison urbaine",
    description:
      "Quartier découpé en points de livraison. BFS visite couche par couche (itinéraire court), DFS explore un chemin avant de revenir.",
    start: "Depot",
    nodes: [
      { id: "Depot", label: "Dépôt" },
      { id: "A", label: "A" },
      { id: "B", label: "B" },
      { id: "C", label: "C" },
      { id: "D", label: "D" },
      { id: "E", label: "E" },
    ],
    adjacency: {
      Depot: ["A", "B"],
      A: ["Depot", "C", "D"],
      B: ["Depot", "E"],
      C: ["A", "D"],
      D: ["A", "C", "E"],
      E: ["B", "D"],
    },
  },
  {
    id: "reseau",
    label: "Réseau social",
    description:
      "Qui atteindre via des invitations ? BFS donne les cercles successifs, DFS suit une chaîne d’amis avant de revenir en arrière.",
    start: "Alice",
    nodes: [
      { id: "Alice", label: "Alice" },
      { id: "Bruno", label: "Bruno" },
      { id: "Chloé", label: "Chloé" },
      { id: "Diego", label: "Diego" },
      { id: "Emma", label: "Emma" },
      { id: "Fanny", label: "Fanny" },
      { id: "Gilles", label: "Gilles" },
    ],
    adjacency: {
      Alice: ["Bruno", "Chloé"],
      Bruno: ["Alice", "Diego", "Emma"],
      Chloé: ["Alice", "Fanny"],
      Diego: ["Bruno", "Gilles"],
      Emma: ["Bruno", "Fanny"],
      Fanny: ["Chloé", "Emma", "Gilles"],
      Gilles: ["Diego", "Fanny"],
    },
  },
  {
    id: "reseau-info",
    label: "Topologie réseau",
    description:
      "Switches et services. Visualisez comment une recherche de panne se propage : BFS privilégie la distance, DFS suit un câble jusqu’au bout.",
    start: "S1",
    nodes: [
      { id: "S1", label: "S1" },
      { id: "S2", label: "S2" },
      { id: "S3", label: "S3" },
      { id: "API", label: "API" },
      { id: "DB", label: "DB" },
      { id: "Cache", label: "Cache" },
      { id: "Worker", label: "Worker" },
    ],
    adjacency: {
      S1: ["S2", "S3"],
      S2: ["S1", "API", "Cache"],
      S3: ["S1", "DB", "Worker"],
      API: ["S2", "Cache"],
      Cache: ["S2", "API", "Worker"],
      DB: ["S3", "Worker"],
      Worker: ["S3", "Cache", "DB"],
    },
  },
]

const algorithmLabels: Record<Algorithm, string> = {
  bfs: "BFS — file (couches)",
  dfs: "DFS — pile (profondeur)",
}

function computeLayout(nodes: Node[]): Layout {
  const radius = 120
  const center = 150
  const count = nodes.length
  const layout: Layout = {}
  nodes.forEach((node, index) => {
    const angle = (2 * Math.PI * index) / count - Math.PI / 2
    layout[node.id] = {
      x: center + radius * Math.cos(angle),
      y: center + radius * Math.sin(angle),
    }
  })
  return layout
}

function cloneArray<T>(values: Iterable<T>): T[] {
  return Array.isArray(values) ? [...values] : Array.from(values)
}

function generateSteps(scenario: GraphScenario, algorithm: Algorithm): Step[] {
  if (algorithm === "bfs") {
    return generateBfsSteps(scenario)
  }
  return generateDfsSteps(scenario)
}

function generateBfsSteps(scenario: GraphScenario): Step[] {
  const { start, adjacency } = scenario
  const queue: string[] = [start]
  const discovered = new Set<string>([start])
  const visited: string[] = []
  const steps: Step[] = [
    {
      title: "Initialisation",
      explanation: `File initialisée avec ${start}. Les sommets en file sont les prochains à explorer.`,
      visited: [],
      frontier: cloneArray(queue),
      discovered: cloneArray(discovered),
      active: start,
    },
  ]

  while (queue.length > 0) {
    const current = queue.shift()!
    if (!visited.includes(current)) {
      visited.push(current)
      steps.push({
        title: `Visite de ${current}`,
        explanation: `On dépile ${current} de la file et on le marque comme visité.`,
        visited: cloneArray(visited),
        frontier: cloneArray(queue),
        discovered: cloneArray(discovered),
        active: current,
      })
    }

    for (const neighbor of adjacency[current] ?? []) {
      if (!discovered.has(neighbor)) {
        discovered.add(neighbor)
        queue.push(neighbor)
        steps.push({
          title: `Découverte de ${neighbor}`,
          explanation: `${neighbor} est ajouté à la file via ${current}. Il sera traité lorsque son tour viendra.`,
          visited: cloneArray(visited),
          frontier: cloneArray(queue),
          discovered: cloneArray(discovered),
          active: current,
          highlightEdge: [current, neighbor],
        })
      }
    }
  }

  steps.push({
    title: "Terminé",
    explanation: "La file est vide : tous les sommets accessibles ont été visités.",
    visited: cloneArray(visited),
    frontier: [],
    discovered: cloneArray(discovered),
  })

  return steps
}

function generateDfsSteps(scenario: GraphScenario): Step[] {
  const { start, adjacency } = scenario
  const stack: string[] = [start]
  const discovered = new Set<string>([start])
  const visited: string[] = []
  const steps: Step[] = [
    {
      title: "Initialisation",
      explanation: `Pile initialisée avec ${start}. DFS explore en profondeur avant de revenir.`,
      visited: [],
      frontier: cloneArray(stack),
      discovered: cloneArray(discovered),
      active: start,
    },
  ]

  while (stack.length > 0) {
    const current = stack.pop()!
    if (!visited.includes(current)) {
      visited.push(current)
      steps.push({
        title: `Visite de ${current}`,
        explanation: `${current} est dépilé et marqué visité. On pousse ses voisins encore inexplorés.`,
        visited: cloneArray(visited),
        frontier: cloneArray(stack),
        discovered: cloneArray(discovered),
        active: current,
      })

      const neighbors = [...(adjacency[current] ?? [])].reverse()
      for (const neighbor of neighbors) {
        if (!discovered.has(neighbor)) {
          discovered.add(neighbor)
          stack.push(neighbor)
          steps.push({
            title: `Empile ${neighbor}`,
            explanation: `${neighbor} est ajouté en haut de la pile ; il sera exploré avant de revenir vers ${current}.`,
            visited: cloneArray(visited),
            frontier: cloneArray(stack),
            discovered: cloneArray(discovered),
            active: current,
            highlightEdge: [current, neighbor],
          })
        }
      }
    }
  }

  steps.push({
    title: "Terminé",
    explanation: "Pile vide : la traversée en profondeur a couvert tous les sommets accessibles.",
    visited: cloneArray(visited),
    frontier: [],
    discovered: cloneArray(discovered),
  })

  return steps
}

const playbackInterval = 1700

export function GraphTraversalPlayground() {
  const [scenarioId, setScenarioId] = useState<GraphScenario["id"]>(scenarios[0].id)
  const [algorithm, setAlgorithm] = useState<Algorithm>("bfs")
  const [stepIndex, setStepIndex] = useState(0)
  const [playing, setPlaying] = useState(false)

  const { scenario, steps } = useMemo<ScenarioSnapshot>(() => {
    const scenario = scenarios.find((item) => item.id === scenarioId) ?? scenarios[0]
    const steps = generateSteps(scenario, algorithm)
    return { scenario, algorithm, steps }
  }, [scenarioId, algorithm])

  useEffect(() => {
    setStepIndex(0)
    setPlaying(false)
  }, [scenarioId, algorithm])

  useEffect(() => {
    if (!playing) return
    const id = window.setInterval(() => {
      setStepIndex((prev) => {
        if (prev >= steps.length - 1) {
          window.clearInterval(id)
          return prev
        }
        return prev + 1
      })
    }, playbackInterval)
    return () => window.clearInterval(id)
  }, [playing, steps.length])

  const current = steps[stepIndex] ?? steps[steps.length - 1]
  const layout = useMemo(() => computeLayout(scenario.nodes), [scenario.nodes])
  const visitedSet = useMemo(() => new Set(current?.visited ?? []), [current?.visited])
  const discoveredSet = useMemo(() => new Set(current?.discovered ?? []), [current?.discovered])

  return (
    <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white/95 dark:bg-slate-950/50 p-5 space-y-5 shadow-sm">
      <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
        <div className="space-y-1.5">
          <h3 className="text-lg font-semibold text-slate-900 dark:text-slate-100">Parcours de graphe interactif</h3>
          <p className="text-sm text-slate-600 dark:text-slate-300 max-w-2xl">{scenario.description}</p>
        </div>
        <div className="flex w-full flex-col gap-3 sm:flex-row sm:items-end sm:justify-end">
          <div className="space-y-1">
            <label className="text-xs font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">Scénario</label>
            <select
              value={scenarioId}
              onChange={(event) => setScenarioId(event.target.value as GraphScenario["id"])}
              className="w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-white/95 dark:bg-slate-900 px-3 py-2 text-sm shadow-sm"
            >
              {scenarios.map((option) => (
                <option key={option.id} value={option.id}>
                  {option.label}
                </option>
              ))}
            </select>
          </div>
          <div className="space-y-1">
            <label className="text-xs font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">Algorithme</label>
            <div className="flex overflow-hidden rounded-lg border border-slate-200 dark:border-slate-700">
              {(["bfs", "dfs"] as Algorithm[]).map((algo) => (
                <button
                  key={algo}
                  onClick={() => setAlgorithm(algo)}
                  className={`flex-1 px-4 py-2 text-xs font-semibold transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500 ${
                    algorithm === algo
                      ? "bg-emerald-500/15 text-emerald-700 dark:text-emerald-300"
                      : "bg-white/70 text-slate-600 hover:bg-emerald-50 dark:bg-slate-950/40 dark:text-slate-300"
                  }`}
                >
                  {algorithmLabels[algo]}
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>

      <div className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_320px]">
        <div className="space-y-3">
          <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white/90 dark:bg-slate-950/40 p-4 shadow-sm">
            <div className="flex items-center justify-between gap-2">
              <div>
                <h4 className="text-sm font-semibold text-slate-800 dark:text-slate-200">{current.title}</h4>
                <p className="text-xs text-slate-500 dark:text-slate-400">{current.explanation}</p>
              </div>
              <span className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">Étape {stepIndex + 1} / {steps.length}</span>
            </div>
            <div className="mt-4 flex flex-wrap items-center gap-3 text-xs">
              <LegendSwatch label="Visité" className="bg-emerald-500/70" />
              <LegendSwatch label="Découvert (file/pile)" className="bg-sky-500/60" />
              <LegendSwatch label="Sommet actif" className="bg-violet-500/70" />
            </div>
          </div>

          <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/60 dark:bg-slate-900/60 p-4 shadow-sm space-y-3">
            <StructureList title={algorithm === "bfs" ? "File (BFS)" : "Pile (DFS)"} items={current.frontier} accent="sky" />
            <StructureList title="Visités" items={current.visited} accent="emerald" />
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <button
              onClick={() => setStepIndex((index) => Math.max(0, index - 1))}
              className="rounded-lg border border-slate-200 dark:border-slate-700 bg-white/80 dark:bg-slate-950/40 px-4 py-2 text-sm font-medium text-slate-600 dark:text-slate-200 shadow-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500 disabled:opacity-40"
              disabled={stepIndex === 0}
            >
              ← Précédent
            </button>
            <button
              onClick={() => setStepIndex((index) => Math.min(steps.length - 1, index + 1))}
              className="rounded-lg border border-emerald-400/60 bg-emerald-500/10 px-4 py-2 text-sm font-semibold text-emerald-700 dark:text-emerald-300 shadow-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500"
            >
              Suivant →
            </button>
            <button
              onClick={() => setPlaying((prev) => !prev)}
              className={`rounded-lg border px-4 py-2 text-sm font-medium shadow-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500 ${
                playing
                  ? "border-rose-400/60 bg-rose-500/10 text-rose-600 dark:text-rose-300"
                  : "border-slate-200 dark:border-slate-700 bg-white/80 dark:bg-slate-950/40 text-slate-600 dark:text-slate-300"
              }`}
            >
              {playing ? "Pause" : "Lecture auto"}
            </button>
          </div>
        </div>

        <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white/90 dark:bg-slate-950/40 p-4 shadow-sm">
          <svg viewBox="0 0 320 320" className="h-full w-full">
            <defs>
              <marker id="arrow" markerWidth="6" markerHeight="6" refX="6" refY="3" orient="auto" markerUnits="strokeWidth">
                <path d="M0,0 L6,3 L0,6 z" fill="currentColor" />
              </marker>
            </defs>
            {scenario.nodes.flatMap((node) => {
              const neighbors = scenario.adjacency[node.id] ?? []
              return neighbors.map((neighbor) => {
                const from = layout[node.id]
                const to = layout[neighbor]
                if (!from || !to) return null
                const dx = to.x - from.x
                const dy = to.y - from.y
                const length = Math.hypot(dx, dy)
                const offsetX = (dx / length) * 20
                const offsetY = (dy / length) * 20
                const highlight =
                  current.highlightEdge &&
                  ((current.highlightEdge[0] === node.id && current.highlightEdge[1] === neighbor) ||
                    (current.highlightEdge[1] === node.id && current.highlightEdge[0] === neighbor))
                return (
                  <line
                    key={`${node.id}-${neighbor}`}
                    x1={from.x + offsetX}
                    y1={from.y + offsetY}
                    x2={to.x - offsetX}
                    y2={to.y - offsetY}
                    strokeWidth={highlight ? 3 : 1.6}
                    stroke={highlight ? "#8b5cf6" : "rgba(100,116,139,0.35)"}
                  />
                )
              })
            })}
            {scenario.nodes.map((node) => {
              const position = layout[node.id]
              if (!position) return null
              const isActive = current.active === node.id
              const isVisited = visitedSet.has(node.id)
              const isFrontier = discoveredSet.has(node.id) && !isVisited
              return (
                <g key={node.id} transform={`translate(${position.x},${position.y})`}>
                  <circle
                    r={18}
                    className={`${
                      isActive
                        ? "fill-violet-500 text-white"
                        : isVisited
                          ? "fill-emerald-500 text-white"
                          : isFrontier
                            ? "fill-sky-500 text-white"
                            : "fill-slate-200 dark:fill-slate-700 text-slate-700 dark:text-slate-200"
                    } drop-shadow`}
                  />
                  <text
                    className="text-[11px] font-semibold"
                    textAnchor="middle"
                    dominantBaseline="middle"
                    fill={isVisited || isActive || isFrontier ? "#f8fafc" : "#1e293b"}
                  >
                    {node.label}
                  </text>
                </g>
              )
            })}
          </svg>
        </div>
      </div>
    </div>
  )
}

type StructureListProps = {
  title: string
  items: string[]
  accent: "emerald" | "sky"
}

function StructureList({ title, items, accent }: StructureListProps) {
  const accentColor = accent === "emerald" ? "text-emerald-600" : "text-sky-600"
  return (
    <div className="space-y-2">
      <p className={`text-xs font-semibold uppercase tracking-wide ${accentColor}`}>{title}</p>
      <div className="flex flex-wrap gap-2">
        {items.length === 0 ? (
          <span className="rounded-full bg-slate-200/70 px-3 py-1 text-xs text-slate-600 dark:bg-slate-800 dark:text-slate-300">
            (vide)
          </span>
        ) : (
          items.map((value, index) => (
            <span
              key={`${value}-${index}`}
              className="rounded-full bg-white/80 px-3 py-1 text-xs font-medium text-slate-600 dark:bg-slate-950/40 dark:text-slate-200 shadow"
            >
              {value}
            </span>
          ))
        )}
      </div>
    </div>
  )
}

type LegendSwatchProps = {
  label: string
  className: string
}

function LegendSwatch({ label, className }: LegendSwatchProps) {
  return (
    <span className="flex items-center gap-2">
      <span className={`inline-block h-3 w-3 rounded-full ${className}`} aria-hidden />
      <span className="text-xs text-slate-600 dark:text-slate-300">{label}</span>
    </span>
  )
}
