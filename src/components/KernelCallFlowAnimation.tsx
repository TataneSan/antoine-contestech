"use client"

import { AnimatePresence, motion } from "framer-motion"
import { useEffect, useMemo, useState } from "react"
import { Button } from "./ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "./ui/card"

const PHASES = {
  user: {
    label: "Espace utilisateur",
    gradient: "from-sky-500 to-blue-500",
    border: "border-sky-400/70",
    text: "text-sky-600 dark:text-sky-300",
    badge: "bg-sky-500/10 text-sky-600 dark:text-sky-300",
  },
  kernel: {
    label: "Noyau",
    gradient: "from-emerald-500 to-teal-500",
    border: "border-emerald-400/70",
    text: "text-emerald-600 dark:text-emerald-300",
    badge: "bg-emerald-500/10 text-emerald-600 dark:text-emerald-300",
  },
  hardware: {
    label: "Matériel",
    gradient: "from-amber-500 to-orange-500",
    border: "border-amber-400/70",
    text: "text-amber-600 dark:text-amber-300",
    badge: "bg-amber-500/10 text-amber-600 dark:text-amber-300",
  },
} as const

type Phase = keyof typeof PHASES

type Step = {
  id: string
  phase: Phase
  title: string
  detail: string
  durationUs: number
  emphasis?: string
}

type Scenario = {
  id: string
  label: string
  summary: string
  steps: Step[]
  insights: string[]
}

const SCENARIOS: Scenario[] = [
  {
    id: "read",
    label: "Lecture disque (read)",
    summary:
      "Un appel read() classique depuis un programme utilisateur. On suit la traversée user → noyau → contrôleur NVMe, puis la remontée des données.",
    steps: [
      {
        id: "user-call",
        phase: "user",
        title: "Appel read(fd, buf, size)",
        detail: "Libc vérifie les paramètres et prépare le tampon utilisateur.",
        durationUs: 30,
        emphasis: "Préparation minimale côté user",
      },
      {
        id: "trap",
        phase: "kernel",
        title: "Transition mode noyau",
        detail: "Instruction syscall, sauvegarde du contexte registre, passage dans la table des appels système.",
        durationUs: 15,
      },
      {
        id: "checks",
        phase: "kernel",
        title: "Vérifications & planification I/O",
        detail: "Vérifie droits, convertit le descripteur en inode, prépare une requête bloc alignée.",
        durationUs: 45,
      },
      {
        id: "dma",
        phase: "hardware",
        title: "DMA NVMe → mémoire",
        detail: "Le contrôleur NVMe lit les pages demandées ; latence dominée par l’accès au support.",
        durationUs: 5200,
        emphasis: "Latence disque majoritaire",
      },
      {
        id: "copy",
        phase: "kernel",
        title: "Copie vers l’espace utilisateur",
        detail: "Kernel copie (ou mappe) les données dans le tampon fourni, met à jour le pointeur de fichier.",
        durationUs: 80,
      },
      {
        id: "return",
        phase: "user",
        title: "Retour au programme",
        detail: "Libc renvoie le nombre d’octets lus ; l’application consomme le buffer.",
        durationUs: 60,
      },
    ],
    insights: [
      "Les accès NVMe dominent la latence totale : la phase matérielle représente > 90 % du temps.",
      "La copie mémoire peut être remplacée par mmap pour éviter un aller-retour supplémentaire.",
    ],
  },
  {
    id: "https",
    label: "Requête HTTPS sortante",
    summary:
      "Une application envoie une requête HTTP/2 via TLS. Les transitions illustrent la pile réseau et la latence réseau dans le trajet.",
    steps: [
      {
        id: "prepare",
        phase: "user",
        title: "Préparation de la requête",
        detail: "Construction des en-têtes, chiffrement TLS via la librairie user-space (session réutilisée).",
        durationUs: 120,
      },
      {
        id: "send",
        phase: "kernel",
        title: "sendmsg() vers la pile TCP",
        detail: "Validation socket, segmentation TLS record → paquets TCP, envoi au driver NIC.",
        durationUs: 70,
      },
      {
        id: "nic-tx",
        phase: "hardware",
        title: "Transmission carte réseau",
        detail: "DMA depuis la mémoire, encodage PHY et émission sur le lien (1 Gb/s).",
        durationUs: 180,
      },
      {
        id: "rtt",
        phase: "hardware",
        title: "Aller-retour réseau",
        detail: "Propagation + file d’attente côté serveur (~12 ms).",
        durationUs: 12_000,
        emphasis: "Latence WAN",
      },
      {
        id: "irq",
        phase: "kernel",
        title: "IRQ + traitement RX",
        detail: "Driver NIC place les paquets de réponse, TCP réassemble et notifie l’espace utilisateur (epoll).",
        durationUs: 95,
      },
      {
        id: "callback",
        phase: "user",
        title: "Callback applicatif",
        detail: "Boucle événementielle lit le socket, décrypte TLS et remet la réponse dans la file de traitement.",
        durationUs: 140,
      },
    ],
    insights: [
      "La latence réseau masque largement le coût CPU : optimiser la pile user/kernel a peu d’effet si le RTT domine.",
      "Le chiffrement TLS se fait en user-space mais consomme du temps CPU notable sur les lots massifs.",
    ],
  },
  {
    id: "fork",
    label: "fork() + execve()",
    summary:
      "Création d’un processus enfant suivie d’un execve. On voit la duplication COW, le chargement ELF et la reprise en user-space.",
    steps: [
      {
        id: "fork-call",
        phase: "user",
        title: "Appel fork()",
        detail: "Le processus parent déclenche la duplication ; arguments vérifiés côté libc.",
        durationUs: 40,
      },
      {
        id: "fork-kernel",
        phase: "kernel",
        title: "Duplication COW",
        detail: "Tables de pages copiées, structures task_struct initialisées, pid assigné.",
        durationUs: 220,
        emphasis: "Opération sensible à la taille du processus",
      },
      {
        id: "schedule-child",
        phase: "kernel",
        title: "Insertion dans le scheduler",
        detail: "Le thread enfant est marqué runnable, contexte préparé pour reprendre en user-space.",
        durationUs: 60,
      },
      {
        id: "exec-call",
        phase: "user",
        title: "Enfant appelle execve",
        detail: "Libc transmet le chemin binaire et l’environnement au noyau.",
        durationUs: 55,
      },
      {
        id: "exec-load",
        phase: "kernel",
        title: "Chargement ELF",
        detail: "Lecture des en-têtes, mapping segments, configuration de la pile et des arguments.",
        durationUs: 1300,
      },
      {
        id: "elf-io",
        phase: "hardware",
        title: "Lecture stockage",
        detail: "Pages de code et de données chargées via page cache (SSD).",
        durationUs: 850,
      },
      {
        id: "transfer",
        phase: "kernel",
        title: "Saut vers l’entrée du programme",
        detail: "Prépare les registres, installe la pile utilisateur, effectue l’iret/eret.",
        durationUs: 110,
      },
      {
        id: "user-start",
        phase: "user",
        title: "main() commence",
        detail: "Le programme enfant exécute son code utilisateur initial.",
        durationUs: 35,
      },
    ],
    insights: [
      "Le coût de execve domine : lecture ELF + mappage mémoire sont prédominants.",
      "fork seul est rapide grâce au copy-on-write ; le surcoût vient du chargement binaire.",
    ],
  },
]

function formatDuration(us: number) {
  if (us < 1000) return `${Math.round(us)} µs`
  const ms = us / 1000
  if (ms < 1000) return `${ms.toFixed(ms < 10 ? 2 : 1)} ms`
  return `${(ms / 1000).toFixed(2)} s`
}

export function KernelCallFlowAnimation() {
  const [scenarioId, setScenarioId] = useState<string>(SCENARIOS[0].id)
  const [stepIndex, setStepIndex] = useState(0)
  const [autoPlay, setAutoPlay] = useState(true)

  const scenario = useMemo(
    () => SCENARIOS.find((item) => item.id === scenarioId) ?? SCENARIOS[0],
    [scenarioId]
  )
  const safeIndex = Math.min(stepIndex, scenario.steps.length - 1)
  const step = scenario.steps[safeIndex]

  useEffect(() => {
    setStepIndex(0)
  }, [scenarioId])

  useEffect(() => {
    if (!autoPlay) return
    const id = window.setInterval(() => {
      setStepIndex((prev) => (prev + 1) % scenario.steps.length)
    }, 5000)
    return () => window.clearInterval(id)
  }, [autoPlay, scenario.steps.length])

  const totalDuration = useMemo(
    () => scenario.steps.reduce((acc, current) => acc + current.durationUs, 0),
    [scenario.steps]
  )
  const cumulative = scenario.steps
    .slice(0, safeIndex + 1)
    .reduce((acc, current) => acc + current.durationUs, 0)

  const perPhase = useMemo(() => {
    const acc: Record<Phase, number> = { user: 0, kernel: 0, hardware: 0 }
    for (const current of scenario.steps) {
      acc[current.phase] += current.durationUs
    }
    return acc
  }, [scenario.steps])

  const progress = totalDuration > 0 ? cumulative / totalDuration : 0

  return (
    <Card className="overflow-hidden border border-slate-200/80 dark:border-slate-700/80">
      <CardHeader className="bg-slate-900 text-white">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <CardTitle className="text-white">Parcours d’un appel noyau</CardTitle>
            <CardDescription className="text-slate-200/80">
              Choisissez un scénario pour voir comment la requête traverse l’espace utilisateur, le noyau et le matériel, avec la part de latence associée à chaque phase.
            </CardDescription>
          </div>
          <div className="flex items-center gap-2">
            <span className="text-xs uppercase tracking-wide text-slate-200/70">Lecture auto</span>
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

        <p className="text-sm text-slate-600 dark:text-slate-300">{scenario.summary}</p>

        <div className="relative h-2 w-full overflow-hidden rounded-full bg-slate-200/80 dark:bg-slate-700/80">
          <motion.div
            className="absolute left-0 top-0 h-full bg-gradient-to-r from-blue-500 via-violet-500 to-fuchsia-500"
            animate={{ width: `${progress * 100}%` }}
            transition={{ type: "spring", stiffness: 160, damping: 24 }}
          />
        </div>
        <div className="text-xs text-slate-500 dark:text-slate-400">
          Progression cumulative : {formatDuration(cumulative)} / {formatDuration(totalDuration)}
        </div>

        <div className="grid gap-4 lg:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)]">
          <div className="space-y-3">
            {scenario.steps.map((item, index) => {
              const phaseCfg = PHASES[item.phase]
              const active = index === safeIndex
              return (
                <motion.button
                  key={item.id}
                  type="button"
                  onClick={() => setStepIndex(index)}
                  whileHover={{ scale: 1.01 }}
                  className={`w-full rounded-2xl border p-4 text-left shadow-sm transition-colors ${
                    active
                      ? `${phaseCfg.border} bg-gradient-to-br ${phaseCfg.gradient} text-white`
                      : "border-slate-200/80 bg-white/80 dark:border-slate-700/80 dark:bg-slate-900/60"
                  }`}
                >
                  <div className="flex items-center justify-between gap-3 text-xs">
                    <span className={`rounded-full px-2 py-1 font-semibold ${phaseCfg.badge}`}>
                      {phaseCfg.label}
                    </span>
                    <span className={active ? "text-white/80" : "text-slate-500 dark:text-slate-400"}>
                      {formatDuration(item.durationUs)}
                    </span>
                  </div>
                  <div className="mt-2 text-base font-semibold">
                    {item.title}
                  </div>
                  <div className={`mt-1 text-sm ${active ? "text-white/90" : "text-slate-600 dark:text-slate-300"}`}>
                    {item.detail}
                  </div>
                  {item.emphasis && (
                    <div className={`mt-2 rounded-md border px-3 py-2 text-xs font-medium ${active ? "border-white/40 bg-white/20 text-white" : "border-slate-200/70 bg-slate-50/80 dark:border-slate-700/70 dark:bg-slate-800/60"}`}>
                      {item.emphasis}
                    </div>
                  )}
                </motion.button>
              )
            })}
          </div>

          <div className="space-y-4">
            <AnimatePresence mode="wait">
              <motion.div
                key={`${scenario.id}-${step.id}`}
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -12 }}
                transition={{ duration: 0.3, ease: "easeOut" }}
                className="rounded-2xl border border-slate-200/80 bg-white/80 p-4 shadow-sm backdrop-blur dark:border-slate-700/80 dark:bg-slate-900/60"
              >
                <div className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-300">
                  Étape actuelle
                </div>
                <div className="mt-2 text-lg font-semibold text-slate-900 dark:text-white">{step.title}</div>
                <p className="mt-2 text-sm leading-relaxed text-slate-700 dark:text-slate-200">{step.detail}</p>
                <p className={`mt-3 text-xs font-medium uppercase tracking-wider ${PHASES[step.phase].text}`}>
                  {PHASES[step.phase].label}
                </p>
              </motion.div>
            </AnimatePresence>

            <div className="rounded-2xl border border-slate-200/80 bg-white/80 p-4 shadow-sm backdrop-blur dark:border-slate-700/80 dark:bg-slate-900/60">
              <div className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-300">
                Répartition des durées
              </div>
              <div className="mt-3 space-y-3 text-sm">
                {(Object.keys(PHASES) as Phase[]).map((phase) => {
                  const value = perPhase[phase]
                  const percent = totalDuration > 0 ? (value / totalDuration) * 100 : 0
                  return (
                    <div key={phase}>
                      <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
                        <span className={`font-semibold ${PHASES[phase].text}`}>{PHASES[phase].label}</span>
                        <span>{percent.toFixed(1)} % ({formatDuration(value)})</span>
                      </div>
                      <div className="mt-1 h-2 w-full overflow-hidden rounded-full bg-slate-200/70 dark:bg-slate-700/70">
                        <motion.div
                          className={`h-full bg-gradient-to-r ${PHASES[phase].gradient}`}
                          style={{ width: `${percent}%` }}
                          initial={{ width: 0 }}
                          animate={{ width: `${percent}%` }}
                          transition={{ type: "spring", stiffness: 160, damping: 20 }}
                        />
                      </div>
                    </div>
                  )
                })}
              </div>
            </div>

            <div className="rounded-2xl border border-slate-200/80 bg-white/80 p-4 shadow-sm backdrop-blur dark:border-slate-700/80 dark:bg-slate-900/60">
              <div className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-300">À retenir</div>
              <ul className="mt-3 space-y-2 text-sm text-slate-700 dark:text-slate-200">
                {scenario.insights.map((insight) => (
                  <li key={insight} className="flex items-start gap-2">
                    <span className="mt-[6px] h-1.5 w-1.5 rounded-full bg-fuchsia-500" />
                    <span>{insight}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  )
}
