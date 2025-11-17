"use client"

import { AnimatePresence, motion } from "framer-motion"
import { useEffect, useMemo, useState } from "react"
import { Button } from "./ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "./ui/card"

interface Era {
  id: string
  label: string
  start: number
  end: number
  tagline: string
  summary: string
  innovations: string[]
  shifts: string[]
  intensity: {
    hardware: number
    software: number
    society: number
  }
}

const ERAS: Era[] = [
  {
    id: "mechanical",
    label: "Mécanisation programmée",
    start: 1801,
    end: 1899,
    tagline: "Les programmes sont matériels (cartes perforées, engrenages)",
    summary:
      "Du métier Jacquard à l’Analytical Engine de Babbage, l’informatique reste mécanique: on encode les instructions dans la matière et l’exécution est séquentielle mais programmable.",
    innovations: [
      "Cartes perforées pour le textile et les statistiques",
      "Concept d’unité de calcul et de mémoire séparées",
      "Travaux d’Ada Lovelace sur les algorithmes symboliques",
    ],
    shifts: [
      "Ingénierie de précision → logique booléenne",
      "Premiers langages « outils » (tables, formules)",
      "Professionnalisation des métiers de calcul",
    ],
    intensity: { hardware: 0.6, software: 0.2, society: 0.3 },
  },
  {
    id: "vacuum",
    label: "Ère électronique",
    start: 1940,
    end: 1959,
    tagline: "Les tubes remplacent les relais, la vitesse décuple",
    summary:
      "ENIAC, EDVAC et consorts introduisent la mémoire électronique et la programmation stockée. Les calculs scientifiques et militaires motivent l’automatisation des tâches répétitives.",
    innovations: [
      "Architecture de von Neumann (programme + données en mémoire)",
      "Assemblage binaire et premiers assembleurs",
      "Émergence des équipes pluridisciplinaires de développement",
    ],
    shifts: [
      "Calcul sériel → traitement électronique à grande vitesse",
      "Naissance de la notion de bug logiciel/documentation",
      "Besoin de méthodes pour tester et valider les programmes",
    ],
    intensity: { hardware: 0.85, software: 0.35, society: 0.4 },
  },
  {
    id: "mainframe",
    label: "Mainframes & time-sharing",
    start: 1960,
    end: 1979,
    tagline: "Un ordinateur partagé, des dizaines d’utilisateurs",
    summary:
      "Les mainframes et mini-ordinateurs introduisent les systèmes d’exploitation multitâches, la compilation optimisante et le réseau naissant. Les entreprises structurent leurs flux d’information.",
    innovations: [
      "UNIX, Multics, bases de données relationnelles",
      "Langages de haut niveau (C, Pascal, SQL)",
      "ARPANET, protocole TCP/IP en gestation",
    ],
    shifts: [
      "Calcul batch → services interactifs",
      "Multiplexage temporel et virtualisation rudimentaire",
      "Méthodes de gestion de projet (waterfall, normes)",
    ],
    intensity: { hardware: 0.7, software: 0.7, society: 0.55 },
  },
  {
    id: "pc-web",
    label: "PC, Web et mobilité",
    start: 1980,
    end: 2009,
    tagline: "L’ordinateur devient personnel et connecté",
    summary:
      "Microprocesseurs, interfaces graphiques et Internet démocratisent l’accès à l’informatique. Les cycles de production s’accélèrent, les standards ouverts gagnent du terrain.",
    innovations: [
      "GUI, souris, paradigmes orientés objet",
      "Web (HTTP, HTML, navigateurs) et open source",
      "Smartphones, app stores, services cloud",
    ],
    shifts: [
      "Du logiciel shrinkwrap au SaaS continu",
      "Design centré utilisateur, accessibilité",
      "Sécurité réseau comme discipline clé",
    ],
    intensity: { hardware: 0.65, software: 0.9, society: 0.85 },
  },
  {
    id: "platforms",
    label: "Plateformes & IA à l’échelle",
    start: 2010,
    end: 2024,
    tagline: "Les données massives nourrissent l’automatisation",
    summary:
      "Cloud hyperscale, IA et edge computing transforment la production logicielle. Les préoccupations éthiques, énergétiques et réglementaires deviennent structurantes.",
    innovations: [
      "GPU/TPU, apprentissage profond, modèles fondamentaux",
      "Infrastructure as Code, DevSecOps, observabilité",
      "Régulations RGPD, DSA, normes éco-conception",
    ],
    shifts: [
      "De l’application monolithique aux microservices",
      "Automatisation de la livraison (CI/CD, feature flags)",
      "Gouvernance des données et responsabilité sociétale",
    ],
    intensity: { hardware: 0.55, software: 0.95, society: 0.95 },
  },
]

const intensityLabels = {
  hardware: "Matériel",
  software: "Logiciel",
  society: "Impact sociétal",
} satisfies Record<keyof Era["intensity"], string>

type IntensityKey = keyof typeof intensityLabels

export function ComputingHistoryTimeline() {
  const [selectedEraId, setSelectedEraId] = useState<string>(ERAS[0].id)
  const [autoPlay, setAutoPlay] = useState(true)

  const selectedIndex = useMemo(
    () => ERAS.findIndex((era) => era.id === selectedEraId),
    [selectedEraId]
  )

  useEffect(() => {
    if (!autoPlay) return
    const id = window.setInterval(() => {
      setSelectedEraId((prev) => {
        const current = ERAS.findIndex((era) => era.id === prev)
        const next = (current + 1) % ERAS.length
        return ERAS[next].id
      })
    }, 6000)
    return () => window.clearInterval(id)
  }, [autoPlay])

  const era = ERAS[selectedIndex] ?? ERAS[0]
  const progression = selectedIndex / Math.max(1, ERAS.length - 1)

  return (
    <Card className="overflow-hidden border border-slate-200/80 dark:border-slate-700/80">
      <CardHeader className="bg-gradient-to-r from-slate-900 via-slate-800 to-slate-900 text-white">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <CardTitle className="text-white">Chronologie animée de l’informatique</CardTitle>
            <CardDescription className="text-slate-100/80">
              Survolez deux siècles de transitions: chaque étape montre comment les innovations techniques changent les pratiques
              professionnelles.
            </CardDescription>
          </div>
          <div className="flex items-center gap-2">
            <span className="text-xs uppercase tracking-wide text-slate-200/80">Lecture auto</span>
            <Button
              variant="secondary"
              size="sm"
              className="bg-white/10 text-white hover:bg-white/20"
              onClick={() => setAutoPlay((v) => !v)}
            >
              {autoPlay ? "Pause" : "Reprendre"}
            </Button>
          </div>
        </div>
      </CardHeader>
      <CardContent className="space-y-6">
        <div className="relative mt-2 h-16">
          <div className="absolute left-0 right-0 top-1/2 h-[3px] -translate-y-1/2 bg-slate-200 dark:bg-slate-700" />
          <motion.div
            className="absolute top-1/2 h-[3px] -translate-y-1/2 bg-gradient-to-r from-blue-500 via-violet-500 to-fuchsia-500"
            animate={{ width: `${progression * 100}%` }}
            transition={{ type: "spring", stiffness: 120, damping: 20 }}
          />
          <motion.div
            className="absolute top-1/2 h-6 w-6 -translate-y-1/2 rounded-full border-4 border-white bg-gradient-to-br from-blue-500 to-violet-500 shadow-lg"
            animate={{ left: `calc(${progression * 100}% - 12px)` }}
            transition={{ type: "spring", stiffness: 180, damping: 25 }}
          />
          {ERAS.map((item, index) => {
            const pos = index / Math.max(1, ERAS.length - 1)
            const active = item.id === era.id
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  setSelectedEraId(item.id)
                  setAutoPlay(false)
                }}
                className="absolute -translate-x-1/2 -translate-y-1/2 text-left"
                style={{ left: `${pos * 100}%`, top: "50%" }}
              >
                <div
                  className={`h-4 w-4 rounded-full border-2 ${
                    active
                      ? "border-blue-500 bg-blue-500"
                      : "border-slate-400 bg-white dark:bg-slate-950"
                  }`}
                />
                <div className="mt-3 w-32 text-xs font-medium text-slate-700 dark:text-slate-200">
                  {item.start}–{item.end}
                </div>
                <div className="text-[11px] text-slate-500 dark:text-slate-400">{item.label}</div>
              </button>
            )
          })}
        </div>

        <div className="grid gap-6 lg:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)]">
          <AnimatePresence mode="wait">
            <motion.div
              key={era.id}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -12 }}
              transition={{ duration: 0.35, ease: "easeOut" }}
              className="rounded-2xl border border-slate-200/80 bg-white/80 p-5 shadow-sm backdrop-blur dark:border-slate-700/80 dark:bg-slate-900/70"
            >
              <div className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                {era.start} – {era.end}
              </div>
              <h3 className="mt-1 text-2xl font-semibold text-slate-900 dark:text-white">{era.label}</h3>
              <p className="mt-2 text-sm text-slate-600 dark:text-slate-300">{era.tagline}</p>
              <p className="mt-4 text-sm leading-relaxed text-slate-700 dark:text-slate-200">{era.summary}</p>
              <div className="mt-5 grid gap-4 md:grid-cols-2">
                <div>
                  <div className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                    Innovations marquantes
                  </div>
                  <ul className="mt-2 space-y-2 text-sm text-slate-700 dark:text-slate-200">
                    {era.innovations.map((innovation) => (
                      <li key={innovation} className="flex items-start gap-2">
                        <span className="mt-[6px] h-1.5 w-1.5 rounded-full bg-blue-500" />
                        <span>{innovation}</span>
                      </li>
                    ))}
                  </ul>
                </div>
                <div>
                  <div className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                    Changements de paradigme
                  </div>
                  <ul className="mt-2 space-y-2 text-sm text-slate-700 dark:text-slate-200">
                    {era.shifts.map((shift) => (
                      <li key={shift} className="flex items-start gap-2">
                        <span className="mt-[6px] h-1.5 w-1.5 rounded-full bg-violet-500" />
                        <span>{shift}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            </motion.div>
          </AnimatePresence>

          <div className="flex flex-col gap-4">
            <div className="rounded-2xl border border-slate-200/80 bg-white/70 p-4 text-sm shadow-sm backdrop-blur dark:border-slate-700/80 dark:bg-slate-900/60">
              <div className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                Intensité relative
              </div>
              <div className="mt-3 space-y-3">
                {(Object.keys(intensityLabels) as IntensityKey[]).map((key) => {
                  const value = era.intensity[key]
                  return (
                    <div key={key}>
                      <div className="flex items-center justify-between text-[13px] text-slate-600 dark:text-slate-300">
                        <span>{intensityLabels[key]}</span>
                        <span>{Math.round(value * 100)}%</span>
                      </div>
                      <div className="mt-1 h-2 w-full overflow-hidden rounded-full bg-slate-200/70 dark:bg-slate-700/70">
                        <motion.div
                          className="h-full rounded-full bg-gradient-to-r from-blue-500 via-cyan-500 to-emerald-500"
                          style={{ width: `${value * 100}%` }}
                          initial={{ width: 0 }}
                          animate={{ width: `${value * 100}%` }}
                          transition={{ type: "spring", stiffness: 160, damping: 20 }}
                        />
                      </div>
                    </div>
                  )
                })}
              </div>
            </div>

            <div className="rounded-2xl border border-slate-200/80 bg-white/70 p-4 shadow-sm backdrop-blur dark:border-slate-700/80 dark:bg-slate-900/60">
              <div className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                Effets systémiques
              </div>
              <ul className="mt-3 space-y-2 text-sm text-slate-700 dark:text-slate-200">
                {era.shifts.slice(0, 2).map((shift) => (
                  <li key={shift} className="rounded-lg border border-slate-200/70 bg-slate-50/80 p-2 text-[13px] leading-relaxed dark:border-slate-700/70 dark:bg-slate-800/60">
                    {shift}
                  </li>
                ))}
              </ul>
              <p className="mt-3 text-[12px] text-slate-500 dark:text-slate-400">
                Les transitions d’une époque à l’autre laissent des traces: héritage matériel, dette logicielle ou nouvelles
                pratiques métier. Comparez les intensités pour identifier ce qui domine.
              </p>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  )
}
