"use client"

import { AnimatePresence, motion } from "framer-motion"
import { useEffect, useMemo, useState } from "react"
import { Button } from "./ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "./ui/card"

const STATES = [
  { id: "new", label: "Nouveau", description: "Créé par le processus mais pas encore planifié" },
  { id: "ready", label: "Prêt", description: "En file d’attente, attend un quantum CPU" },
  { id: "running", label: "En exécution", description: "Occupe un cœur CPU" },
  { id: "blocked", label: "Bloqué (I/O)", description: "Attend un événement externe ou un verrou" },
  { id: "terminated", label: "Terminé", description: "A libéré ses ressources" },
] as const

type StateId = (typeof STATES)[number]["id"]

type StepMetric = { label: string; value: string }

type ScenarioStep = {
  id: string
  label: string
  explanation: string
  states: Record<StateId, string[]>
  schedulerNote: string
  metrics: StepMetric[]
}

type Scenario = {
  id: string
  label: string
  threads: string[]
  steps: ScenarioStep[]
  insights: string[]
}

const THREAD_COLORS = [
  "bg-blue-500", // 0
  "bg-emerald-500",
  "bg-amber-500",
  "bg-fuchsia-500",
  "bg-rose-500",
]

const SCENARIOS: Scenario[] = [
  {
    id: "interactive",
    label: "Interaction utilisateur + tâches batch",
    threads: ["UI", "I/O", "Batch"],
    steps: [
      {
        id: "spawn",
        label: "Création des threads",
        explanation:
          "L’interface utilisateur (UI) vient d’être lancée, un worker I/O attend des requêtes disque, la tâche batch est en attente.",
        states: {
          new: ["UI"],
          ready: ["Batch"],
          running: [],
          blocked: ["I/O"],
          terminated: [],
        },
        schedulerNote: "Le scheduler place UI devant pour respecter la réactivité.",
        metrics: [
          { label: "Latence attendue UI", value: "Faible" },
          { label: "Quantum", value: "5 ms" },
        ],
      },
      {
        id: "ui-running",
        label: "UI obtient le CPU",
        explanation:
          "Le thread UI consomme son quantum, le worker I/O reste bloqué en attendant la réponse disque. La tâche batch patiente en file prête.",
        states: {
          new: [],
          ready: ["Batch"],
          running: ["UI"],
          blocked: ["I/O"],
          terminated: [],
        },
        schedulerNote: "Priorité dynamique pour les threads interactifs.",
        metrics: [
          { label: "Longueur file prête", value: "1" },
          { label: "Utilisation CPU", value: "33 % (sur 1 cœur)" },
        ],
      },
      {
        id: "io-wakeup",
        label: "I/O réveille UI",
        explanation:
          "L’I/O se termine, UI repasse prêt avec un événement à traiter. Le batch prend le CPU pendant que l’UI traite l’I/O.",
        states: {
          new: [],
          ready: ["UI"],
          running: ["Batch"],
          blocked: [],
          terminated: ["I/O"],
        },
        schedulerNote: "Le thread batch utilise le quantum tandis que l’UI revient en tête de file.",
        metrics: [
          { label: "Réveil I/O → UI", value: "Signal + interruption" },
          { label: "Temps d’attente UI", value: "1 quantum" },
        ],
      },
      {
        id: "ui-finish",
        label: "UI répond, batch continue",
        explanation:
          "UI consomme un court quantum pour traiter l’événement puis se rendort. Batch poursuit jusqu’à la prochaine I/O.",
        states: {
          new: [],
          ready: ["Batch"],
          running: ["UI"],
          blocked: [],
          terminated: ["I/O"],
        },
        schedulerNote: "Rotation rapide : UI → Batch → UI",
        metrics: [
          { label: "Taux de changement contexte", value: "Élevé" },
          { label: "Réactivité", value: "< 10 ms" },
        ],
      },
    ],
    insights: [
      "La priorité adaptative garde l’interface fluide sans affamer le batch.",
      "Le worker I/O retourne au pool après avoir signalé l’UI.",
    ],
  },
  {
    id: "cpu-bound",
    label: "Threads CPU-bound sur 2 cœurs",
    threads: ["SimA", "SimB", "GC"],
    steps: [
      {
        id: "start",
        label: "Deux tâches lourdes démarrent",
        explanation:
          "SimA et SimB arrivent en même temps. Le thread GC (garbage collector) reste prêt mais inactif jusqu’à un seuil mémoire.",
        states: {
          new: ["SimA", "SimB"],
          ready: ["GC"],
          running: [],
          blocked: [],
          terminated: [],
        },
        schedulerNote: "Ordonnancement CFS : insertion dans l’arbre RB par poids.",
        metrics: [
          { label: "Cœurs disponibles", value: "2" },
          { label: "Load avg", value: "2.3" },
        ],
      },
      {
        id: "steady",
        label: "Phase stable",
        explanation:
          "SimA et SimB occupent chacun un cœur. Le GC accumule du crédit virtuel mais reste prêt.",
        states: {
          new: [],
          ready: ["GC"],
          running: ["SimA", "SimB"],
          blocked: [],
          terminated: [],
        },
        schedulerNote: "CFS maintient le partage équitable (vruntime).",
        metrics: [
          { label: "Utilisation CPU", value: "≈ 100 %" },
          { label: "Latence GC", value: "< 50 ms" },
        ],
      },
      {
        id: "gc-preempt",
        label: "Préemption pour GC",
        explanation:
          "Le GC atteint son seuil de crédit : SimB est préempté, GC passe en exécution pour un court scan mémoire.",
        states: {
          new: [],
          ready: ["SimB"],
          running: ["SimA", "GC"],
          blocked: [],
          terminated: [],
        },
        schedulerNote: "CFS repositionne SimB avec un vruntime plus élevé.",
        metrics: [
          { label: "Pause GC", value: "4 ms" },
          { label: "Equité", value: "Préservée" },
        ],
      },
      {
        id: "finish",
        label: "SimB termine",
        explanation:
          "SimB termine sa boucle, se retire. SimA et GC se partagent le CPU selon leurs besoins restants.",
        states: {
          new: [],
          ready: [],
          running: ["SimA"],
          blocked: [],
          terminated: ["SimB", "GC"],
        },
        schedulerNote: "Libération ressources → chute de load avg.",
        metrics: [
          { label: "Threads restants", value: "1" },
          { label: "Thermique", value: "Stabilité" },
        ],
      },
    ],
    insights: [
      "Le vruntime garantit que les threads CPU-bound restent équitables.",
      "Les tâches de maintenance (GC) s’insèrent en courte rafale puis se terminent.",
    ],
  },
  {
    id: "deadlock",
    label: "Risque d’interblocage",
    threads: ["T1", "T2", "Watchdog"],
    steps: [
      {
        id: "locks",
        label: "Chaque thread prend un verrou",
        explanation:
          "T1 détient le verrou A, T2 le verrou B. Le watchdog surveille mais reste prêt.",
        states: {
          new: ["Watchdog"],
          ready: [],
          running: ["T1", "T2"],
          blocked: [],
          terminated: [],
        },
        schedulerNote: "Exécution parallèle sur deux cœurs.",
        metrics: [
          { label: "Verrous détenus", value: "A (T1), B (T2)" },
          { label: "Timeout watchdog", value: "10 ms" },
        ],
      },
      {
        id: "wait",
        label: "Attente croisée",
        explanation:
          "T1 veut B, T2 veut A → chacun passe bloqué. Deadlock imminent.",
        states: {
          new: [],
          ready: ["Watchdog"],
          running: [],
          blocked: ["T1", "T2"],
          terminated: [],
        },
        schedulerNote: "Les threads cèdent le CPU en attente de mutex.",
        metrics: [
          { label: "Temps bloqué", value: "> 5 ms" },
          { label: "Progrès", value: "0" },
        ],
      },
      {
        id: "detect",
        label: "Watchdog déclenche une récupération",
        explanation:
          "Le watchdog détecte l’absence de progrès : il préempte, journalise et réinitialise l’un des verrous.",
        states: {
          new: [],
          ready: [],
          running: ["Watchdog"],
          blocked: ["T1", "T2"],
          terminated: [],
        },
        schedulerNote: "Priorité temps réel pour rompre l’attente circulaire.",
        metrics: [
          { label: "Action", value: "reset verrou B" },
          { label: "Impact", value: "T2 réveillé" },
        ],
      },
      {
        id: "recovery",
        label: "Récupération",
        explanation:
          "T2 reprend, libère ses verrous. T1 continue, watchdog retourne prêt.",
        states: {
          new: [],
          ready: ["Watchdog"],
          running: ["T2"],
          blocked: ["T1"],
          terminated: [],
        },
        schedulerNote: "Politique d’ordre global sur les verrous appliquée.",
        metrics: [
          { label: "Starvation", value: "Évitée" },
          { label: "Logs", value: "Incident consigné" },
        ],
      },
    ],
    insights: [
      "Toujours définir un ordre total d’acquisition des verrous.",
      "Un watchdog ou un timeout aide à casser l’attente circulaire.",
    ],
  },
]

function getThreadColor(thread: string) {
  const index = Math.abs(
    thread.split("").reduce((acc, char) => acc + char.charCodeAt(0), 0)
  ) % THREAD_COLORS.length
  return THREAD_COLORS[index]
}

export function ThreadLifecycleAnimation() {
  const [scenarioId, setScenarioId] = useState<string>(SCENARIOS[0].id)
  const [stepIndex, setStepIndex] = useState(0)
  const [autoPlay, setAutoPlay] = useState(true)

  const scenario = useMemo(
    () => SCENARIOS.find((item) => item.id === scenarioId) ?? SCENARIOS[0],
    [scenarioId]
  )
  const step = scenario.steps[Math.min(stepIndex, scenario.steps.length - 1)]

  useEffect(() => {
    setStepIndex(0)
  }, [scenarioId])

  useEffect(() => {
    if (!autoPlay) return
    const id = window.setInterval(() => {
      setStepIndex((prev) => (prev + 1) % scenario.steps.length)
    }, 4500)
    return () => window.clearInterval(id)
  }, [autoPlay, scenario.steps.length])

  const progress = (stepIndex + 1) / scenario.steps.length

  return (
    <Card className="overflow-hidden border border-slate-200/80 dark:border-slate-700/80">
      <CardHeader className="bg-gradient-to-r from-slate-900 via-slate-800 to-slate-900 text-white">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <CardTitle className="text-white">Cycle de vie des threads</CardTitle>
            <CardDescription className="text-slate-100/80">
              Visualisez les transitions prêt/exécution/blocage pour différents profils de charge. Chaque jeton représente un thread concret.
            </CardDescription>
          </div>
          <div className="flex items-center gap-2">
            <span className="text-xs uppercase tracking-wide text-slate-200/80">Lecture auto</span>
            <Button
              variant="secondary"
              size="sm"
              className="bg-white/10 text-white hover:bg-white/20"
              onClick={() => setAutoPlay((value) => !value)}
            >
              {autoPlay ? "Pause" : "Reprendre"}
            </Button>
          </div>
        </div>
      </CardHeader>
      <CardContent className="space-y-6">
        <div className="flex flex-wrap gap-2">
          {SCENARIOS.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => setScenarioId(item.id)}
              className={`rounded-full border px-3 py-1.5 text-xs font-medium transition-colors ${
                scenario.id === item.id
                  ? "border-blue-500 bg-blue-500/10 text-blue-600 dark:text-blue-200"
                  : "border-slate-200 bg-white text-slate-600 hover:border-blue-300 hover:text-blue-500 dark:border-slate-700 dark:bg-slate-900"
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>

        <div className="relative h-2 w-full overflow-hidden rounded-full bg-slate-200/80 dark:bg-slate-700/80">
          <motion.div
            className="absolute left-0 top-0 h-full bg-gradient-to-r from-blue-500 via-violet-500 to-fuchsia-500"
            animate={{ width: `${progress * 100}%` }}
            transition={{ type: "spring", stiffness: 160, damping: 25 }}
          />
        </div>

        <div className="grid gap-4 md:grid-cols-5">
          {STATES.map((state, index) => {
            const isHighlighted = step.states[state.id]?.length
            return (
              <div
                key={state.id}
                className={`flex h-full flex-col gap-3 rounded-2xl border p-4 transition-colors ${
                  isHighlighted
                    ? "border-blue-400/70 bg-blue-50/70 dark:border-blue-400/40 dark:bg-blue-500/10"
                    : "border-slate-200/80 bg-white/70 dark:border-slate-700/80 dark:bg-slate-900/60"
                }`}
              >
                <div className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-300">
                  {state.label}
                </div>
                <p className="text-[11px] text-slate-500 dark:text-slate-400">{state.description}</p>
                <div className="flex flex-wrap gap-2">
                  <AnimatePresence mode="popLayout">
                    {(step.states[state.id] ?? []).map((thread) => (
                      <motion.span
                        key={`${thread}-${state.id}`}
                        layout
                        layoutId={`${scenario.id}-${thread}`}
                        initial={{ opacity: 0, scale: 0.8 }}
                        animate={{ opacity: 1, scale: 1 }}
                        exit={{ opacity: 0, scale: 0.8 }}
                        transition={{ type: "spring", stiffness: 260, damping: 20 }}
                        className={`inline-flex items-center rounded-full px-2 py-1 text-[11px] font-semibold text-white shadow ${getThreadColor(thread)}`}
                      >
                        {thread}
                      </motion.span>
                    ))}
                  </AnimatePresence>
                </div>
              </div>
            )
          })}
        </div>

        <AnimatePresence mode="wait">
          <motion.div
            key={step.id}
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -12 }}
            transition={{ duration: 0.3, ease: "easeOut" }}
            className="rounded-2xl border border-slate-200/80 bg-white/70 p-4 shadow-sm backdrop-blur dark:border-slate-700/80 dark:bg-slate-900/60"
          >
            <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
              <div className="max-w-2xl">
                <h4 className="text-lg font-semibold text-slate-900 dark:text-white">{step.label}</h4>
                <p className="mt-2 text-sm leading-relaxed text-slate-700 dark:text-slate-200">{step.explanation}</p>
                <p className="mt-3 text-xs font-medium uppercase tracking-wider text-blue-600 dark:text-blue-300">
                  {step.schedulerNote}
                </p>
              </div>
              <div className="grid gap-2 text-xs text-slate-600 dark:text-slate-300">
                {step.metrics.map((metric) => (
                  <div key={metric.label} className="flex items-center gap-2 rounded-md border border-slate-200/70 bg-slate-50/80 px-3 py-2 dark:border-slate-700/70 dark:bg-slate-800/60">
                    <span className="font-semibold text-slate-700 dark:text-slate-200">{metric.label}</span>
                    <span className="ml-auto text-sm text-slate-600 dark:text-slate-300">{metric.value}</span>
                  </div>
                ))}
              </div>
            </div>
          </motion.div>
        </AnimatePresence>

        <div className="rounded-2xl border border-slate-200/80 bg-white/70 p-4 shadow-sm backdrop-blur dark:border-slate-700/80 dark:bg-slate-900/60">
          <div className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-300">À retenir</div>
          <ul className="mt-3 space-y-2 text-sm text-slate-700 dark:text-slate-200">
            {scenario.insights.map((insight) => (
              <li key={insight} className="flex items-start gap-2">
                <span className="mt-[6px] h-1.5 w-1.5 rounded-full bg-violet-500" />
                <span>{insight}</span>
              </li>
            ))}
          </ul>
        </div>
      </CardContent>
    </Card>
  )
}
