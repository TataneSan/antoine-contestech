"use client"

import { AnimatePresence, motion } from "framer-motion"
import { useMemo, useState } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "./ui/card"

const AXES = [
  {
    id: "privacy",
    label: "Données & vie privée",
    description: "Collecte minimale, consentement clair, gouvernance des données.",
    risks: ["Fuites ou usages secondaires", "Non-conformité RGPD"],
    baseline: ["Tenir un registre de traitements", "Mettre en place la minimisation des données"],
  },
  {
    id: "ai",
    label: "IA & biais",
    description: "Modèles explicables, gestion des biais et documentation des jeux de données.",
    risks: ["Discrimination involontaire", "Manque de transparence sur les décisions"],
    baseline: ["Jeux de tests d’équité", "Processus de revue humaine"],
  },
  {
    id: "accessibility",
    label: "Accessibilité & inclusion",
    description: "Respecter WCAG, multiplier les modalités d’accès et impliquer les publics concernés.",
    risks: ["Exclusion d’utilisateurs", "Non-conformité légale"],
    baseline: ["Audit WCAG 2.1", "Tests utilisateurs représentatifs"],
  },
  {
    id: "environment",
    label: "Empreinte environnementale",
    description: "Sobriété logicielle, mesure d’empreinte et optimisation énergétique.",
    risks: ["Coûts énergétiques élevés", "Image dégradée"],
    baseline: ["Mesurer l’usage des ressources", "Choisir des datacenters bas-carbone"],
  },
] as const

type AxisId = (typeof AXES)[number]["id"]

type Profile = {
  id: string
  label: string
  narrative: string
  weights: Record<AxisId, number>
  actions: Record<AxisId, { quickWins: string[]; structural: string[] }>
  metrics: { label: string; value: string }[]
}

const PROFILES: Profile[] = [
  {
    id: "startup",
    label: "Start-up B2C",
    narrative:
      "Public large, collecte de données clients et personnalisation via IA. Besoin de réactivité tout en rassurant investisseurs et utilisateurs.",
    weights: {
      privacy: 0.85,
      ai: 0.75,
      accessibility: 0.55,
      environment: 0.45,
    },
    actions: {
      privacy: {
        quickWins: ["Cartographier les flux de données", "Mettre en place des durées de conservation explicites"],
        structural: ["Nommer un DPO fractionné", "Chiffrer données sensibles au repos et en transit"],
      },
      ai: {
        quickWins: ["Documenter les features sensibles", "Évaluer l’équité sur trois segments clés"],
        structural: ["Mettre un comité éthique produit", "Conserver un journal de décisions algorithmiques"],
      },
      accessibility: {
        quickWins: ["Mettre des contrastes et alternatives textuelles", "Prévoir un mode hors connexion"],
        structural: ["Intégrer des tests utilisateurs avec handicaps", "Définir un budget accessibilité par sprint"],
      },
      environment: {
        quickWins: ["Suivre l’usage CPU/GPU par fonctionnalité", "Éteindre les environnements de staging la nuit"],
        structural: ["Choisir une région cloud bas carbone", "Mettre des budgets carbone pour les nouvelles features"],
      },
    },
    metrics: [
      { label: "Budget conformité", value: "8 % du run" },
      { label: "Temps alloué IA responsable", value: "1 sprint / trimestre" },
    ],
  },
  {
    id: "collectivite",
    label: "Collectivité publique",
    narrative:
      "Services essentiels pour tous les citoyens, contraintes réglementaires fortes, ressources limitées mais exigences élevées d’accessibilité et de protection des données.",
    weights: {
      privacy: 0.9,
      ai: 0.6,
      accessibility: 0.95,
      environment: 0.6,
    },
    actions: {
      privacy: {
        quickWins: ["Publier la politique de confidentialité claire", "Mettre des formulaires d’opposition en ligne"],
        structural: ["Sensibiliser les équipes métiers", "Procédure de notification d’incident <72h"],
      },
      ai: {
        quickWins: ["Limiter l’usage de black-box", "Créer un registre des algorithmes publics"],
        structural: ["Audit externe régulier", "Co-construction avec associations"],
      },
      accessibility: {
        quickWins: ["Sous-titrer les vidéos", "Proposer plusieurs canaux de contact"],
        structural: ["Mettre en place un référent accessibilité", "Marchés publics intégrant critères WCAG"],
      },
      environment: {
        quickWins: ["Évaluer l’impact des impressions papier → numérique", "Réduire les pièces jointes lourdes"],
        structural: ["Plan pluriannuel de sobriété numérique", "Indicateurs énergie dans les rapports publics"],
      },
    },
    metrics: [
      { label: "Accès universel", value: "Objectif 100 % services AA" },
      { label: "Plan climat", value: "Alignement COP régionale" },
    ],
  },
  {
    id: "opensource",
    label: "Projet open source communautaire",
    narrative:
      "Peu de budget, contributions dispersées, besoin de transparence et de durabilité pour attirer les bénévoles.",
    weights: {
      privacy: 0.6,
      ai: 0.4,
      accessibility: 0.7,
      environment: 0.55,
    },
    actions: {
      privacy: {
        quickWins: ["Limiter la télémétrie", "Documenter les dépendances qui collectent des données"],
        structural: ["Processus d’opt-in clair", "Guide contributeur sur la vie privée"],
      },
      ai: {
        quickWins: ["Privilégier des modèles pré-entraînés ouverts", "Lister les limitations connues"],
        structural: ["Mettre en place une revue communautaire des datasets", "Plan de retrait en cas d’abus"],
      },
      accessibility: {
        quickWins: ["Checklist accessibilité dans les PR", "Palette de couleurs accessible par défaut"],
        structural: ["Nommer un champion accessibilité", "Sprints communautaires dédiés"],
      },
      environment: {
        quickWins: ["Conseiller le self-hosting sobre", "Mettre à jour les dépendances pour réduire le poids"],
        structural: ["Documenter l’empreinte des releases", "Automatiser les tests de consommation"],
      },
    },
    metrics: [
      { label: "Temps bénévole disponible", value: "~10 h/semaine" },
      { label: "Budget infra", value: "< 500 €/an" },
    ],
  },
]

function weightToLabel(weight: number) {
  if (weight >= 0.85) return "Critique"
  if (weight >= 0.65) return "Prioritaire"
  if (weight >= 0.45) return "Important"
  return "Surveiller"
}

export function DigitalImpactMatrix() {
  const [profileId, setProfileId] = useState<string>(PROFILES[0].id)
  const [focusAxis, setFocusAxis] = useState<AxisId>(AXES[0].id)

  const profile = useMemo(
    () => PROFILES.find((item) => item.id === profileId) ?? PROFILES[0],
    [profileId]
  )

  return (
    <Card className="overflow-hidden border border-slate-200/80 dark:border-slate-700/80">
      <CardHeader className="bg-slate-900 text-white">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <CardTitle className="text-white">Matrice d’impact sociétal</CardTitle>
            <CardDescription className="text-slate-200/80">
              Sélectionnez un contexte pour adapter les actions sur les données, l’IA, l’accessibilité et l’empreinte environnementale.
            </CardDescription>
          </div>
          <div className="flex items-center gap-2">
            {PROFILES.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => setProfileId(item.id)}
                className={`rounded-full border px-3 py-1.5 text-xs font-medium transition-colors ${
                  profile.id === item.id
                    ? "border-blue-500 bg-blue-500/10 text-blue-200"
                    : "border-white/30 bg-white/10 text-slate-200 hover:border-blue-300/60 hover:text-blue-200"
                }`}
              >
                {item.label}
              </button>
            ))}
          </div>
        </div>
      </CardHeader>
      <CardContent className="space-y-6">
        <p className="text-sm text-slate-600 dark:text-slate-300">{profile.narrative}</p>

        <div className="overflow-hidden rounded-2xl border border-slate-200/80 dark:border-slate-700/80">
          <div className="grid grid-cols-[minmax(0,1.1fr)_minmax(0,1fr)_minmax(0,1fr)] gap-px bg-slate-200/60 text-xs font-semibold uppercase tracking-wider text-slate-500 dark:bg-slate-700 dark:text-slate-300">
            <div className="bg-white/80 px-4 py-3 dark:bg-slate-900/80">Axe</div>
            <div className="bg-white/80 px-4 py-3 dark:bg-slate-900/80">Risques & garde-fous</div>
            <div className="bg-white/80 px-4 py-3 dark:bg-slate-900/80">Actions recommandées</div>
          </div>
          <div className="bg-slate-200/60 dark:bg-slate-700/60">
            {AXES.map((axis) => {
              const weight = profile.weights[axis.id]
              const actions = profile.actions[axis.id]
              const highlighted = focusAxis === axis.id
              return (
                <motion.div
                  key={axis.id}
                  layout
                  className={`grid grid-cols-[minmax(0,1.1fr)_minmax(0,1fr)_minmax(0,1fr)] gap-px transition-colors ${
                    highlighted
                      ? "bg-blue-200/80 dark:bg-blue-500/20"
                      : "bg-transparent"
                  }`}
                >
                  <div
                    className="bg-white/90 px-4 py-4 text-sm dark:bg-slate-900/80"
                    onClick={() => setFocusAxis(axis.id)}
                    role="button"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <div className="font-semibold text-slate-900 dark:text-white">{axis.label}</div>
                      <span className="rounded-full border border-blue-500/40 bg-blue-500/10 px-2 py-0.5 text-[11px] font-semibold text-blue-600 dark:border-blue-400/40 dark:text-blue-200">
                        {weightToLabel(weight)}
                      </span>
                    </div>
                    <p className="mt-2 text-xs text-slate-600 dark:text-slate-300">{axis.description}</p>
                    <div className="mt-3 h-2 w-full overflow-hidden rounded-full bg-slate-200/80 dark:bg-slate-700/80">
                      <motion.div
                        className="h-full bg-gradient-to-r from-blue-500 via-violet-500 to-fuchsia-500"
                        style={{ width: `${weight * 100}%` }}
                        initial={{ width: 0 }}
                        animate={{ width: `${weight * 100}%` }}
                        transition={{ type: "spring", stiffness: 180, damping: 22 }}
                      />
                    </div>
                  </div>
                  <div className="bg-white/90 px-4 py-4 text-sm dark:bg-slate-900/80">
                    <div className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                      Risques principaux
                    </div>
                    <ul className="mt-2 space-y-1 text-xs text-slate-600 dark:text-slate-300">
                      {axis.risks.map((risk) => (
                        <li key={risk} className="flex items-start gap-2">
                          <span className="mt-[6px] h-1.5 w-1.5 rounded-full bg-rose-500" />
                          <span>{risk}</span>
                        </li>
                      ))}
                    </ul>
                    <div className="mt-3 text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                      Garde-fous de base
                    </div>
                    <ul className="mt-2 space-y-1 text-xs text-slate-600 dark:text-slate-300">
                      {axis.baseline.map((item) => (
                        <li key={item} className="flex items-start gap-2">
                          <span className="mt-[6px] h-1.5 w-1.5 rounded-full bg-emerald-500" />
                          <span>{item}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                  <div className="bg-white/90 px-4 py-4 text-sm dark:bg-slate-900/80">
                    <div className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                      Quick wins
                    </div>
                    <ul className="mt-2 space-y-1 text-xs text-slate-600 dark:text-slate-300">
                      {actions.quickWins.map((item) => (
                        <li key={item} className="flex items-start gap-2">
                          <span className="mt-[6px] h-1.5 w-1.5 rounded-full bg-amber-500" />
                          <span>{item}</span>
                        </li>
                      ))}
                    </ul>
                    <div className="mt-3 text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                      Chantiers structurants
                    </div>
                    <ul className="mt-2 space-y-1 text-xs text-slate-600 dark:text-slate-300">
                      {actions.structural.map((item) => (
                        <li key={item} className="flex items-start gap-2">
                          <span className="mt-[6px] h-1.5 w-1.5 rounded-full bg-violet-500" />
                          <span>{item}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </motion.div>
              )
            })}
          </div>
        </div>

        <div className="grid gap-4 lg:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)]">
          <AnimatePresence mode="wait">
            <motion.div
              key={`${profile.id}-${focusAxis}`}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -12 }}
              transition={{ duration: 0.3, ease: "easeOut" }}
              className="rounded-2xl border border-slate-200/80 bg-white/80 p-4 shadow-sm backdrop-blur dark:border-slate-700/80 dark:bg-slate-900/60"
            >
              <div className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-300">
                Focalisation actuelle — {AXES.find((axis) => axis.id === focusAxis)?.label}
              </div>
              <p className="mt-2 text-sm leading-relaxed text-slate-700 dark:text-slate-200">
                Pondération : {weightToLabel(profile.weights[focusAxis])}. Identifiez les actions rapides pour sécuriser le périmètre,
                puis planifiez les chantiers structurants pour aller plus loin.
              </p>
              <p className="mt-3 text-xs text-slate-500 dark:text-slate-300">
                Astuce : associez des indicateurs mesurables (taux de demandes d’accès, audits WCAG réussis, consommation énergétique) à chaque action pour vérifier l’impact réel.
              </p>
            </motion.div>
          </AnimatePresence>

          <div className="rounded-2xl border border-slate-200/80 bg-white/80 p-4 shadow-sm backdrop-blur dark:border-slate-700/80 dark:bg-slate-900/60">
            <div className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-300">Indicateurs à suivre</div>
            <ul className="mt-3 space-y-2 text-sm text-slate-700 dark:text-slate-200">
              {profile.metrics.map((metric) => (
                <li key={metric.label} className="flex items-center justify-between gap-2 rounded-md border border-slate-200/70 bg-slate-50/80 px-3 py-2 dark:border-slate-700/70 dark:bg-slate-800/60">
                  <span className="font-semibold text-slate-700 dark:text-slate-200">{metric.label}</span>
                  <span className="text-xs text-slate-500 dark:text-slate-300">{metric.value}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </CardContent>
    </Card>
  )
}
