"use client"

import { AnimatePresence, motion } from "framer-motion"
import { useEffect, useMemo, useState } from "react"
import { Button } from "./ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "./ui/card"

const STAGES = [
  { id: "fetch", label: "Fetch", hint: "PC → mémoire : lecture de l’instruction" },
  { id: "decode", label: "Decode", hint: "Décodeur : opcode, modes d’adressage" },
  { id: "execute", label: "Execute", hint: "ALU / unité d’adresse calcule" },
  { id: "memory", label: "Mémoire", hint: "Accès mémoire (lecture/écriture)" },
  { id: "writeback", label: "Write-back", hint: "Registres / flags mis à jour" },
] as const

type StageId = (typeof STAGES)[number]["id"]

type Instruction = {
  id: string
  label: string
  category: "memory" | "alu" | "branch"
  microOps: Record<StageId, string>
}

type BubbleSlot = {
  cycle: number
  stageId: StageId
  label: string
  detail: string
}

type Program = {
  id: string
  label: string
  description: string
  instructions: Instruction[]
  startCycles?: number[]
  hazards: string[]
  bubbleSlots?: BubbleSlot[]
  timelineNotes?: string[]
}

type StageCell =
  | { type: "instruction"; instructionIndex: number }
  | { type: "bubble"; label: string; detail: string }
  | { type: "idle" }

type CycleRow = {
  cycle: number
  stages: Record<StageId, StageCell>
  bus: string
  note?: string
}

const INSTRUCTION_COLORS = [
  "bg-sky-500/25 text-sky-900 dark:text-sky-100",
  "bg-emerald-500/25 text-emerald-900 dark:text-emerald-100",
  "bg-orange-500/25 text-amber-900 dark:text-amber-100",
  "bg-fuchsia-500/25 text-fuchsia-900 dark:text-fuchsia-100",
  "bg-rose-500/25 text-rose-900 dark:text-rose-100",
]

const PROGRAMS: Program[] = [
  {
    id: "load-add-store",
    label: "Séquence LOAD → ADD → STORE",
    description:
      "Trois instructions qui se nourrissent les unes des autres. Idéal pour visualiser un pipeline fluide sans aléa : chaque cycle introduit une instruction tandis que les précédentes avancent d’un stage.",
    instructions: [
      {
        id: "load",
        label: "LOAD R1, [R2 + #4]",
        category: "memory",
        microOps: {
          fetch: "PC place l’adresse de l’instruction sur le bus ; la mémoire renvoie l’opcode LOAD",
          decode: "Le décodeur repère un accès mémoire, récupère registre base (R2) et offset immédiat",
          execute: "ALU additionne R2 et l’immédiat pour produire l’adresse effective",
          memory: "Bus de données lit la valeur située à l’adresse calculée",
          writeback: "Registre R1 reçoit la donnée ; flags inchangés, PC incrémenté",
        },
      },
      {
        id: "add",
        label: "ADD R3, R3, R1",
        category: "alu",
        microOps: {
          fetch: "PC → mémoire : on récupère l’opcode ADD",
          decode: "Lecture des opérandes sources (R3, R1) dans le banc de registres",
          execute: "ALU additionne R3 + R1, met à jour les flags",
          memory: "Pas d’accès mémoire: on utilise le bypass de résultat",
          writeback: "Résultat stocké dans R3, flags conditionnels mis à jour",
        },
      },
      {
        id: "store",
        label: "STORE R3 → [R4]",
        category: "memory",
        microOps: {
          fetch: "PC lit l’opcode STORE en mémoire",
          decode: "Chargement de R3 comme source, R4 comme base d’adresse",
          execute: "ALU calcule l’adresse de destination (R4 + offset)",
          memory: "Bus de données écrit R3 vers la mémoire (write-back)",
          writeback: "Pas d’écriture registre ; PC avance, file store commit",
        },
      },
    ],
    hazards: [
      "Le résultat du LOAD est transféré directement à l’ADD via forwarding (bypass)",
      "Le STORE lit la mémoire dans le stage MEM, ce qui libère le bus pour la prochaine instruction",
    ],
  },
  {
    id: "load-use-stall",
    label: "Latence mémoire cachée par un stall",
    description:
      "Un accès mémoire lent impose un cycle de bulle : l’ADD dépend de la valeur chargée et doit attendre que le stage MEM se termine.",
    instructions: [
      {
        id: "load-slow",
        label: "LOAD R1, [R2] (latence)",
        category: "memory",
        microOps: {
          fetch: "Lecture de l’instruction LOAD",
          decode: "Adresse effective basée sur R2",
          execute: "ALU prépare l’adresse de lecture",
          memory: "Lecture mémoire multi-cycle (cache miss → RAM)",
          writeback: "R1 reçoit la donnée une fois la RAM revenue",
        },
      },
      {
        id: "add-wait",
        label: "ADD R3, R3, R1",
        category: "alu",
        microOps: {
          fetch: "Lecture de l’opcode ADD (préchargé)",
          decode: "Le scoreboard voit la dépendance sur R1",
          execute: "ALU additionne dès que le forwarding fournit la donnée",
          memory: "Pas d’accès mémoire",
          writeback: "R3 mis à jour, flags recalculés",
        },
      },
      {
        id: "sub-free",
        label: "SUB R4, R4, #1",
        category: "alu",
        microOps: {
          fetch: "L’instruction SUB est récupérée",
          decode: "Opérandes lus (R4 et immédiat)",
          execute: "ALU soustrait",
          memory: "Pas d’accès mémoire",
          writeback: "R4 mis à jour",
        },
      },
    ],
    startCycles: [0, 2, 3],
    hazards: [
      "Cycle 3: bulle injectée pendant que le LOAD attend la RAM",
      "Le forwarding débloque l’ADD dès que le résultat est disponible",
    ],
    bubbleSlots: [
      {
        cycle: 2,
        stageId: "decode",
        label: "Bulle (stall)",
        detail: "Le décodeur reste en attente : R1 n’est pas encore prêt",
      },
    ],
    timelineNotes: [
      "Cycle 1 : fetch/load d’une adresse → requête mémoire",
      "Cycle 2 : le pipeline décale mais la donnée n’est pas prête",
      "Cycle 3 : bulle, le stage decode attend le forwarding",
      "Cycle 4 : le résultat revient, l’ADD peut s’exécuter",
      "Cycle 5 : SUB progresse, pipeline de nouveau rempli",
      "Cycle 6 : vidange des stages restants",
    ],
  },
  {
    id: "branch-flush",
    label: "Branche mal prédite",
    description:
      "Un branchement conditionnel mal prédit force un vidage (flush) de deux cycles avant que la bonne cible ne soit récupérée.",
    instructions: [
      {
        id: "cmp",
        label: "CMP R1, #0",
        category: "alu",
        microOps: {
          fetch: "Lecture de l’instruction de comparaison",
          decode: "Lecture du registre R1 et de l’immédiat",
          execute: "ALU soustrait pour mettre à jour les flags",
          memory: "Pas d’accès mémoire",
          writeback: "Flags (Z/N) mis à jour",
        },
      },
      {
        id: "branch",
        label: "BNE label",
        category: "branch",
        microOps: {
          fetch: "Le prédicteur suppose que la branche ne sera pas prise",
          decode: "Calcul de la cible potentielle, vérification du flag Z",
          execute: "Résolution: branche finalement prise",
          memory: "Flush du pipeline : pas d’accès mémoire",
          writeback: "PC charge l’adresse cible, invalidation des instructions suivantes",
        },
      },
      {
        id: "load-target",
        label: "LOAD R5, [R6]",
        category: "memory",
        microOps: {
          fetch: "Nouvelle cible: fetch après flush",
          decode: "Prépare l’adresse effective",
          execute: "ALU additionne",
          memory: "Lecture mémoire sur la cible",
          writeback: "R5 mis à jour",
        },
      },
      {
        id: "add-target",
        label: "ADD R7, R7, R5",
        category: "alu",
        microOps: {
          fetch: "Lecture ADD",
          decode: "Lit R7 et R5",
          execute: "Accumulation",
          memory: "Pas d’accès mémoire",
          writeback: "R7 mis à jour",
        },
      },
    ],
    startCycles: [0, 1, 4, 5],
    hazards: [
      "Cycle 3–4 : pipeline vidé → deux bulles dues au flush",
      "Le prédicteur mis à jour réduit la pénalité lors des itérations suivantes",
    ],
    bubbleSlots: [
      {
        cycle: 2,
        stageId: "fetch",
        label: "Flush",
        detail: "Fetch annulé : la branche prise invalide l’instruction spéculative",
      },
      {
        cycle: 3,
        stageId: "decode",
        label: "Flush",
        detail: "Decode annulé : la bonne cible n’est pas encore connue",
      },
    ],
    timelineNotes: [
      "Cycle 1 : comparaison met à jour les flags",
      "Cycle 2 : branche décodée, spéculation",
      "Cycle 3 : mauvaise prédiction → flush du fetch",
      "Cycle 4 : pipeline vide le temps que le PC cible arrive",
      "Cycle 5 : fetch de la cible",
      "Cycle 6 : instructions post-branche reprennent",
      "Cycle 7 : vidange finale",
    ],
  },
]

function buildTimeline(program: Program): CycleRow[] {
  const startCycles = program.startCycles ?? program.instructions.map((_, index) => index)
  const bubbleMap = new Map<string, BubbleSlot>()
  for (const bubble of program.bubbleSlots ?? []) {
    bubbleMap.set(`${bubble.cycle}-${bubble.stageId}`, bubble)
  }
  const lastStart = startCycles.reduce((max, start) => Math.max(max, start), 0)
  const totalCycles = lastStart + STAGES.length + 1
  const rows: CycleRow[] = []

  for (let cycle = 0; cycle < totalCycles; cycle += 1) {
    const stages: Record<StageId, StageCell> = {
      fetch: { type: "idle" },
      decode: { type: "idle" },
      execute: { type: "idle" },
      memory: { type: "idle" },
      writeback: { type: "idle" },
    }
    const busEvents: string[] = []

    for (const stage of STAGES) {
      const bubble = bubbleMap.get(`${cycle}-${stage.id}`)
      if (bubble) {
        stages[stage.id] = { type: "bubble", label: bubble.label, detail: bubble.detail }
        busEvents.push(stage.id === "fetch" ? "Fetch annulé" : "Pipeline stall")
        continue
      }

      let occupant: StageCell | undefined
      for (let instIndex = 0; instIndex < program.instructions.length; instIndex += 1) {
        const start = startCycles[instIndex] ?? instIndex
        const stageIdx = STAGES.findIndex((s) => s.id === stage.id)
        if (cycle === start + stageIdx) {
          occupant = { type: "instruction", instructionIndex: instIndex }
          break
        }
      }
      stages[stage.id] = occupant ?? { type: "idle" }

      if (occupant?.type === "instruction") {
        const instruction = program.instructions[occupant.instructionIndex]
        if (stage.id === "fetch") {
          busEvents.push(`Fetch ${instruction.label}`)
        }
        if (stage.id === "memory" && instruction.category === "memory") {
          busEvents.push(`Mémoire ↔ ${instruction.label}`)
        }
      }
    }

    const row: CycleRow = {
      cycle: cycle + 1,
      stages,
      bus: busEvents.length > 0 ? busEvents.join(" · ") : "Bus libre / aucune activité",
      note: program.timelineNotes?.[cycle],
    }
    rows.push(row)
  }

  // Supprimer les cycles de fin entièrement vides
  while (rows.length > 0) {
    const last = rows[rows.length - 1]
    const hasInstruction = STAGES.some((stage) => last.stages[stage.id].type !== "idle")
    if (!hasInstruction) {
      rows.pop()
    } else {
      break
    }
  }

  return rows
}

export function VonNeumannCycleAnimation() {
  const [programId, setProgramId] = useState<string>(PROGRAMS[0].id)
  const [cycleIndex, setCycleIndex] = useState(0)
  const [autoPlay, setAutoPlay] = useState(true)
  const [focusStage, setFocusStage] = useState<StageId>("execute")

  const program = useMemo(() => PROGRAMS.find((item) => item.id === programId) ?? PROGRAMS[0], [programId])
  const timeline = useMemo(() => buildTimeline(program), [program])
  const safeIndex = Math.min(cycleIndex, Math.max(0, timeline.length - 1))
  const cycle = timeline[safeIndex]

  useEffect(() => {
    setCycleIndex(0)
  }, [programId])

  useEffect(() => {
    if (!autoPlay || timeline.length === 0) return
    const id = window.setInterval(() => {
      setCycleIndex((prev) => (prev + 1) % timeline.length)
    }, 4000)
    return () => window.clearInterval(id)
  }, [autoPlay, timeline.length])

  const focusCell = cycle?.stages[focusStage]
  let focusTitle = "Pipeline inactif"
  let focusText = "Aucune instruction ne traverse ce stage durant ce cycle."
  if (focusCell?.type === "instruction") {
    const instruction = program.instructions[focusCell.instructionIndex]
    focusTitle = `${instruction.label} — ${STAGES.find((s) => s.id === focusStage)?.label ?? ""}`
    focusText = instruction.microOps[focusStage]
  } else if (focusCell?.type === "bubble") {
    focusTitle = focusCell.label
    focusText = focusCell.detail
  }

  return (
    <Card className="overflow-hidden border border-slate-200/80 dark:border-slate-700/80">
      <CardHeader className="bg-slate-900 text-white">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <CardTitle className="text-white">Cycle fetch → decode → execute</CardTitle>
            <CardDescription className="text-slate-200/80">
              Choisissez un scénario pour observer la progression des instructions et les bulles injectées par les aléas (latence, branchement).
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
          {PROGRAMS.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => setProgramId(item.id)}
              className={`rounded-full border px-3 py-1.5 text-xs font-medium transition-colors ${
                program.id === item.id
                  ? "border-blue-500 bg-blue-500/10 text-blue-600 dark:text-blue-200"
                  : "border-slate-200 bg-white text-slate-600 hover:border-blue-300 hover:text-blue-500 dark:border-slate-700 dark:bg-slate-900"
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>

        <p className="text-sm text-slate-600 dark:text-slate-300">{program.description}</p>

        <div className="flex flex-wrap gap-2 text-xs">
          {STAGES.map((stage) => (
            <button
              key={stage.id}
              type="button"
              onClick={() => setFocusStage(stage.id)}
              className={`rounded-full border px-3 py-1 transition-colors ${
                focusStage === stage.id
                  ? "border-violet-500 bg-violet-500/10 text-violet-600 dark:text-violet-200"
                  : "border-slate-200 bg-white text-slate-600 hover:border-violet-400 hover:text-violet-500 dark:border-slate-700 dark:bg-slate-900"
              }`}
              title={stage.hint}
            >
              {stage.label}
            </button>
          ))}
        </div>

        <div className="overflow-x-auto rounded-xl border border-slate-200/80 dark:border-slate-700/80">
          <table className="min-w-full divide-y divide-slate-200 text-sm dark:divide-slate-700">
            <thead className="bg-slate-50/70 dark:bg-slate-800/70">
              <tr>
                <th className="px-4 py-2 text-left text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-300">
                  Cycle
                </th>
                {STAGES.map((stage) => (
                  <th
                    key={stage.id}
                    className="px-4 py-2 text-left text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-300"
                  >
                    {stage.label}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200 dark:divide-slate-700">
              {timeline.map((row, rowIndex) => (
                <tr
                  key={row.cycle}
                  className={rowIndex === safeIndex ? "bg-blue-500/5 dark:bg-blue-500/10" : "bg-white dark:bg-slate-900"}
                >
                  <td className="whitespace-nowrap px-4 py-2 text-xs font-semibold text-slate-600 dark:text-slate-300">
                    {row.cycle}
                  </td>
                  {STAGES.map((stage, stageIndex) => {
                    const cell = row.stages[stage.id]
                    if (cell.type === "instruction") {
                      const instruction = program.instructions[cell.instructionIndex]
                      const color = INSTRUCTION_COLORS[cell.instructionIndex % INSTRUCTION_COLORS.length]
                      return (
                        <td key={stage.id} className="px-4 py-2 align-top">
                          <div className={`w-full rounded-md px-2 py-1 text-xs font-medium ${color}`}>
                            {instruction.label}
                          </div>
                          <div className="mt-1 text-[11px] text-slate-500 dark:text-slate-400">
                            {instruction.microOps[stage.id].slice(0, 80)}
                            {instruction.microOps[stage.id].length > 80 ? "…" : ""}
                          </div>
                        </td>
                      )
                    }
                    if (cell.type === "bubble") {
                      return (
                        <td key={stage.id} className="px-4 py-2 align-top text-xs">
                          <div className="rounded-md border border-amber-400/70 bg-amber-100/70 px-2 py-1 text-amber-700 dark:border-amber-500/60 dark:bg-amber-500/10 dark:text-amber-100">
                            {cell.label}
                          </div>
                          <div className="mt-1 text-[11px] text-amber-700/80 dark:text-amber-200/80">{cell.detail}</div>
                        </td>
                      )
                    }
                    return (
                      <td key={stage.id} className="px-4 py-2 text-xs text-slate-400 dark:text-slate-500">
                        —
                      </td>
                    )
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="grid gap-4 lg:grid-cols-[minmax(0,1.3fr)_minmax(0,1fr)]">
          <AnimatePresence mode="wait">
            <motion.div
              key={`${program.id}-${safeIndex}-${focusStage}`}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.3, ease: "easeOut" }}
              className="rounded-2xl border border-slate-200/80 bg-slate-50/70 p-4 shadow-sm dark:border-slate-700/80 dark:bg-slate-900/60"
            >
              <div className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-300">
                Cycle {cycle?.cycle ?? 0} · Stage {STAGES.find((s) => s.id === focusStage)?.label}
              </div>
              <h4 className="mt-2 text-lg font-semibold text-slate-900 dark:text-white">{focusTitle}</h4>
              <p className="mt-2 text-sm leading-relaxed text-slate-700 dark:text-slate-200">{focusText}</p>
              {cycle?.note && (
                <p className="mt-3 text-xs text-slate-500 dark:text-slate-300">{cycle.note}</p>
              )}
            </motion.div>
          </AnimatePresence>

          <div className="rounded-2xl border border-slate-200/80 bg-slate-50/70 p-4 shadow-sm dark:border-slate-700/80 dark:bg-slate-900/60">
            <div className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-300">
              Activité bus / commentaires
            </div>
            <div className="mt-2 rounded-md border border-slate-200/70 bg-white/80 p-3 text-sm text-slate-700 dark:border-slate-700/70 dark:bg-slate-950/40 dark:text-slate-200">
              {cycle?.bus ?? "—"}
            </div>
            <ul className="mt-4 space-y-2 text-xs text-slate-600 dark:text-slate-300">
              {program.hazards.map((hazard) => (
                <li key={hazard} className="flex items-start gap-2">
                  <span className="mt-[6px] h-1.5 w-1.5 rounded-full bg-rose-500" />
                  <span>{hazard}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </CardContent>
    </Card>
  )
}
