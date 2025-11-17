"use client"

import { useEffect, useMemo, useState } from "react"

type Item = {
  id: string
  label: string
  category?: string
}

type Scenario = {
  id: string
  label: string
  description: string
  setNames: {
    a: string
    b: string
  }
  items: Item[]
  setA: string[]
  setB: string[]
}

type Membership = Record<string, { inA: boolean; inB: boolean }>

type Operation = "union" | "intersection" | "aOnly" | "bOnly" | "symmetric"

const scenarios: Scenario[] = [
  {
    id: "etudiants",
    label: "Étudiants (option IA vs stage)",
    description:
      "Manipulez des profils d’étudiants: certains suivent l’option IA, d’autres ont choisi la voie stage long. Comparez les intersections et différences pour visualiser les effectifs.",
    setNames: {
      a: "Option IA",
      b: "Stage long",
    },
    items: [
      { id: "aline", label: "Aline", category: "L3" },
      { id: "bilal", label: "Bilal", category: "L3" },
      { id: "carla", label: "Carla", category: "L2" },
      { id: "diego", label: "Diego", category: "L2" },
      { id: "emma", label: "Emma", category: "L1" },
      { id: "fatou", label: "Fatou", category: "L1" },
      { id: "gael", label: "Gaël", category: "L2" },
      { id: "hana", label: "Hana", category: "L3" },
    ],
    setA: ["aline", "carla", "diego", "hana"],
    setB: ["aline", "bilal", "gael", "hana"],
  },
  {
    id: "microservices",
    label: "Services (cache vs critique)",
    description:
      "Analysez un parc de microservices où certains sont cacheables et d’autres critiques pour la facturation. L’objectif: voir quels services cumulent les caractéristiques.",
    setNames: {
      a: "Cacheable",
      b: "Critiques facture",
    },
    items: [
      { id: "auth", label: "Auth", category: "Infra" },
      { id: "billing", label: "Billing", category: "Business" },
      { id: "catalog", label: "Catalog", category: "Business" },
      { id: "search", label: "Search", category: "Business" },
      { id: "recommend", label: "Reco", category: "ML" },
      { id: "analytics", label: "Analytics", category: "Data" },
      { id: "emails", label: "Emails", category: "Support" },
    ],
    setA: ["catalog", "search", "recommend", "analytics"],
    setB: ["billing", "catalog", "auth"],
  },
  {
    id: "reseau",
    label: "Réseau social (développeurs)",
    description:
      "Classez des profils Tech : qui contribue à l’open source et qui anime des meetups ? Utilisez les opérateurs ensemblistes pour identifier les profils clés.",
    setNames: {
      a: "Open source",
      b: "Meetups",
    },
    items: [
      { id: "ines", label: "Inès", category: "Backend" },
      { id: "julien", label: "Julien", category: "Data" },
      { id: "kevin", label: "Kévin", category: "Mobile" },
      { id: "lea", label: "Léa", category: "Frontend" },
      { id: "malik", label: "Malik", category: "Cloud" },
      { id: "nina", label: "Nina", category: "Security" },
      { id: "olivia", label: "Olivia", category: "DevRel" },
    ],
    setA: ["ines", "julien", "nina", "olivia"],
    setB: ["lea", "malik", "nina", "olivia"],
  },
]

const operations: { id: Operation; label: string; description: string }[] = [
  {
    id: "union",
    label: "A ∪ B",
    description: "Appartient à {A} ou {B} (ou les deux).",
  },
  {
    id: "intersection",
    label: "A ∩ B",
    description: "Présent dans {A} et {B}.",
  },
  {
    id: "aOnly",
    label: "A \ B",
    description: "Uniquement dans {A} (pas dans {B}).",
  },
  {
    id: "bOnly",
    label: "B \ A",
    description: "Uniquement dans {B} (pas dans {A}).",
  },
  {
    id: "symmetric",
    label: "A Δ B",
    description: "Dans exactement un des deux ensembles.",
  },
]

function buildMembership(scenario: Scenario): Membership {
  const state: Membership = {}
  for (const item of scenario.items) {
    state[item.id] = {
      inA: scenario.setA.includes(item.id),
      inB: scenario.setB.includes(item.id),
    }
  }
  return state
}

function formatList(items: Item[]): string {
  if (items.length === 0) return "∅"
  return items.map((item) => item.label).join(", ")
}

export function SetRelationExplorer() {
  const [scenarioId, setScenarioId] = useState<Scenario["id"]>(scenarios[0].id)
  const scenario = useMemo(() => scenarios.find((s) => s.id === scenarioId) ?? scenarios[0], [scenarioId])
  const [membership, setMembership] = useState<Membership>(() => buildMembership(scenarios[0]))
  const [operation, setOperation] = useState<Operation>("union")

  useEffect(() => {
    setMembership(buildMembership(scenario))
    setOperation("union")
  }, [scenario])

  const classification = useMemo(() => {
    return scenario.items.map((item) => {
      const status = membership[item.id] ?? { inA: false, inB: false }
      const zone = status.inA && status.inB ? "both" : status.inA ? "a" : status.inB ? "b" : "none"
      return {
        item,
        ...status,
        zone,
      }
    })
  }, [scenario.items, membership])

  const stats = useMemo(() => {
    const aOnly = classification.filter((entry) => entry.inA && !entry.inB)
    const bOnly = classification.filter((entry) => !entry.inA && entry.inB)
    const both = classification.filter((entry) => entry.inA && entry.inB)
    const none = classification.filter((entry) => !entry.inA && !entry.inB)
    return {
      aOnly,
      bOnly,
      both,
      none,
      sizeA: aOnly.length + both.length,
      sizeB: bOnly.length + both.length,
      union: aOnly.length + bOnly.length + both.length,
    }
  }, [classification])

  const resultItems = useMemo(() => {
    switch (operation) {
      case "union":
        return classification.filter((entry) => entry.inA || entry.inB).map((entry) => entry.item)
      case "intersection":
        return classification.filter((entry) => entry.inA && entry.inB).map((entry) => entry.item)
      case "aOnly":
        return stats.aOnly.map((entry) => entry.item)
      case "bOnly":
        return stats.bOnly.map((entry) => entry.item)
      case "symmetric":
        return classification.filter((entry) => entry.inA !== entry.inB).map((entry) => entry.item)
      default:
        return []
    }
  }, [classification, operation, stats.aOnly, stats.bOnly])

  const activeOperation = useMemo(
    () => operations.find((op) => op.id === operation),
    [operation]
  )

  const setLabel = useMemo(() => ({
    a: scenario.setNames.a,
    b: scenario.setNames.b,
  }), [scenario.setNames])

  const handleToggle = (itemId: string, key: "inA" | "inB") => {
    setMembership((prev) => {
      const current = prev[itemId] ?? { inA: false, inB: false }
      return {
        ...prev,
        [itemId]: {
          ...current,
          [key]: !current[key],
        },
      }
    })
  }

  return (
    <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white/90 dark:bg-slate-950/50 p-5 space-y-5 shadow-sm">
      <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
        <div className="space-y-1.5">
          <h3 className="text-lg font-semibold text-slate-900 dark:text-slate-100">Atelier ensembles & relations</h3>
          <p className="text-sm text-slate-600 dark:text-slate-300 max-w-2xl">{scenario.description}</p>
        </div>
        <div className="w-full max-w-xs space-y-2">
          <label className="text-xs font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">Scénario</label>
          <select
            value={scenarioId}
            onChange={(event) => setScenarioId(event.target.value as Scenario["id"])}
            className="w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-white/95 dark:bg-slate-900 px-3 py-2 text-sm shadow-sm"
          >
            {scenarios.map((option) => (
              <option key={option.id} value={option.id}>
                {option.label}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <SummaryCard title={`|A| — ${setLabel.a}`} value={stats.sizeA} accent="emerald" detail={formatList([...stats.aOnly, ...stats.both].map((entry) => entry.item))} />
        <SummaryCard title={`|B| — ${setLabel.b}`} value={stats.sizeB} accent="sky" detail={formatList([...stats.bOnly, ...stats.both].map((entry) => entry.item))} />
        <SummaryCard title="|A ∩ B|" value={stats.both.length} accent="violet" detail={formatList(stats.both.map((entry) => entry.item))} />
        <SummaryCard title="Hors A et B" value={stats.none.length} accent="amber" detail={formatList(stats.none.map((entry) => entry.item))} />
      </div>

      <div className="space-y-3">
        <div className="flex flex-wrap gap-2">
          {operations.map((op) => (
            <button
              key={op.id}
              onClick={() => setOperation(op.id)}
              className={`rounded-full border px-4 py-1.5 text-sm transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500 ${
                op.id === operation
                  ? "border-emerald-500 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300"
                  : "border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:border-emerald-400/70 hover:text-emerald-600"
              }`}
            >
              {op.label.replace("A", setLabel.a).replace("B", setLabel.b)}
            </button>
          ))}
        </div>
        {activeOperation ? (
          <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/60 dark:bg-slate-900/60 p-4 space-y-2">
            <div className="flex flex-col gap-1 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <h4 className="text-sm font-semibold text-slate-800 dark:text-slate-200">Résultat: {activeOperation.label.replace("A", setLabel.a).replace("B", setLabel.b)}</h4>
                <p className="text-xs text-slate-500 dark:text-slate-400">{activeOperation.description.replace("{A}", setLabel.a).replace("{B}", setLabel.b)}</p>
              </div>
              <span className="text-xs font-semibold text-slate-500 dark:text-slate-400">{resultItems.length} élément(s)</span>
            </div>
            <div className="flex flex-wrap gap-2">
              {resultItems.length === 0 ? (
                <span className="rounded-full bg-slate-200/60 px-3 py-1 text-xs font-medium text-slate-600 dark:bg-slate-800 dark:text-slate-300">
                  ∅ (aucun élément)
                </span>
              ) : (
                resultItems.map((item) => (
                  <span
                    key={item.id}
                    className="rounded-full bg-emerald-500/15 px-3 py-1 text-xs font-medium text-emerald-700 dark:text-emerald-300"
                  >
                    {item.label}
                  </span>
                ))
              )}
            </div>
          </div>
        ) : null}
      </div>

      <div className="grid gap-3 md:grid-cols-2 lg:grid-cols-3">
        {classification.map((entry) => (
          <div
            key={entry.item.id}
            className={`rounded-xl border p-4 shadow-sm transition-colors ${
              entry.zone === "both"
                ? "border-violet-400/60 bg-violet-500/10"
                : entry.zone === "a"
                  ? "border-emerald-400/60 bg-emerald-500/10"
                  : entry.zone === "b"
                    ? "border-sky-400/60 bg-sky-500/10"
                    : "border-slate-200 dark:border-slate-800 bg-white/70 dark:bg-slate-900/60"
            }`}
          >
            <div className="flex items-start justify-between gap-2">
              <div>
                <p className="text-sm font-semibold text-slate-800 dark:text-slate-100">{entry.item.label}</p>
                {entry.item.category ? (
                  <p className="text-xs text-slate-500 dark:text-slate-400">{entry.item.category}</p>
                ) : null}
              </div>
              <span className="rounded-full bg-white/50 px-3 py-1 text-xs font-medium text-slate-600 dark:bg-slate-950/40 dark:text-slate-300">
                {entry.zone === "both" ? "A ∩ B" : entry.zone === "a" ? "A" : entry.zone === "b" ? "B" : "—"}
              </span>
            </div>
            <div className="mt-4 flex gap-2">
              <ToggleButton
                active={entry.inA}
                label={setLabel.a}
                onClick={() => handleToggle(entry.item.id, "inA")}
                accent="emerald"
              />
              <ToggleButton
                active={entry.inB}
                label={setLabel.b}
                onClick={() => handleToggle(entry.item.id, "inB")}
                accent="sky"
              />
            </div>
          </div>
        ))}
      </div>

      <p className="text-xs text-slate-500 dark:text-slate-400">
        Astuce: placez des éléments « hors A et B » pour matérialiser le complément de l’union (l’univers moins A ∪ B) et visualiser une partition complète.
      </p>
    </div>
  )
}

type SummaryCardProps = {
  title: string
  value: number
  accent: "emerald" | "sky" | "violet" | "amber"
  detail: string
}

function SummaryCard({ title, value, accent, detail }: SummaryCardProps) {
  const accentClass = {
    emerald: "text-emerald-600 dark:text-emerald-300",
    sky: "text-sky-600 dark:text-sky-300",
    violet: "text-violet-600 dark:text-violet-300",
    amber: "text-amber-600 dark:text-amber-300",
  }[accent]

  return (
    <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white/80 dark:bg-slate-900/60 p-4 shadow-sm">
      <p className="text-xs font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">{title}</p>
      <p className={`mt-1 text-2xl font-semibold ${accentClass}`}>{value}</p>
      <p className="mt-2 text-xs text-slate-500 dark:text-slate-400 line-clamp-3">{detail}</p>
    </div>
  )
}

type ToggleButtonProps = {
  active: boolean
  label: string
  onClick: () => void
  accent: "emerald" | "sky"
}

function ToggleButton({ active, label, onClick, accent }: ToggleButtonProps) {
  const colors =
    accent === "emerald"
      ? {
          active: "border-emerald-500 bg-emerald-500/15 text-emerald-700 dark:text-emerald-300",
          idle: "border-emerald-200 dark:border-emerald-700/60 text-emerald-600 dark:text-emerald-300",
        }
      : {
          active: "border-sky-500 bg-sky-500/15 text-sky-700 dark:text-sky-300",
          idle: "border-sky-200 dark:border-sky-700/60 text-sky-600 dark:text-sky-300",
        }

  return (
    <button
      onClick={onClick}
      className={`flex-1 rounded-lg border px-3 py-2 text-xs font-semibold shadow-sm transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-offset-transparent ${
        active ? colors.active : `${colors.idle} bg-white/70 dark:bg-slate-950/30`
      }`}
      type="button"
    >
      {active ? "✓ " : ""}
      {label}
    </button>
  )
}
