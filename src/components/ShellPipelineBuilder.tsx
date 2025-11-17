"use client"

import { useMemo, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'

type Source = {
  id: string
  label: string
  command: string
  description: string
}

type Filter = {
  id: string
  label: string
  command: string
  description: string
}

type Sink = {
  id: string
  label: string
  command: string
  description: string
}

const sources: Source[] = [
  {
    id: 'log',
    label: 'Fichier de logs',
    command: 'cat app.log',
    description: 'Streaming d’un fichier texte (suivi par tail -f).',
  },
  {
    id: 'csv',
    label: 'CSV',
    command: 'cat data.csv',
    description: 'Données tabulaires ; parfait pour cut/sort.',
  },
  {
    id: 'process',
    label: 'Processus',
    command: 'ps aux',
    description: 'Lister les processus avec PID, mémoire, commande.',
  },
]

const filters: Filter[] = [
  {
    id: 'grep',
    label: 'grep',
    command: 'grep "ERROR"',
    description: 'Filtrer les lignes contenant un motif (regex ou simple).',
  },
  {
    id: 'awk',
    label: 'awk',
    command: "awk '{print $1, $5}'",
    description: 'Sélectionner et reformater des colonnes.',
  },
  {
    id: 'cut',
    label: 'cut',
    command: 'cut -d, -f1',
    description: 'Extraire la colonne 1 d’un CSV (virgule).',
  },
  {
    id: 'sort',
    label: 'sort',
    command: 'sort -nr',
    description: 'Trier numériquement en ordre décroissant.',
  },
  {
    id: 'uniq',
    label: 'uniq -c',
    command: 'uniq -c',
    description: 'Compter les occurrences consécutives.',
  },
  {
    id: 'head',
    label: 'head',
    command: 'head -n 10',
    description: 'Ne garder que les 10 premières lignes.',
  },
]

const sinks: Sink[] = [
  {
    id: 'file',
    label: 'Rediriger vers un fichier',
    command: '> rapport.txt',
    description: 'Écrase le fichier de sortie; combinez avec >> pour append.',
  },
  {
    id: 'pager',
    label: 'Pager interactif',
    command: '| less -R',
    description: 'Navigation interactive dans un long flux.',
  },
  {
    id: 'clipboard',
    label: 'Copier',
    command: '| pbcopy',
    description: 'macOS: envoyer vers le presse-papier. Sous Linux: xclip.',
  },
]

export function ShellPipelineBuilder() {
  const [sourceId, setSourceId] = useState<Source['id']>('log')
  const [selectedFilters, setSelectedFilters] = useState<string[]>(['grep', 'cut', 'uniq', 'sort', 'head'])
  const [sinkId, setSinkId] = useState<Sink['id']>('pager')

  const source = sources.find((candidate) => candidate.id === sourceId) ?? sources[0]
  const sink = sinks.find((candidate) => candidate.id === sinkId) ?? sinks[0]

  const orderedFilters = useMemo(
    () => filters.filter((filter) => selectedFilters.includes(filter.id)),
    [selectedFilters],
  )

  const command = useMemo(() => {
    const parts = [source.command, ...orderedFilters.map((filter) => filter.command)]
    let pipeline = parts.join(' | ')
    if (sink.command.startsWith('>')) {
      pipeline = `${pipeline} ${sink.command}`
    } else {
      pipeline = `${pipeline} ${sink.command}`
    }
    return pipeline
  }, [source.command, orderedFilters, sink.command])

  const toggleFilter = (id: string) => {
    setSelectedFilters((current) =>
      current.includes(id) ? current.filter((item) => item !== id) : [...current, id],
    )
  }

  return (
    <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white/80 dark:bg-slate-900/60 backdrop-blur p-5 space-y-5">
      <div className="flex flex-col gap-3 md:flex-row md:items-start md:justify-between">
        <div>
          <h3 className="text-lg font-semibold text-slate-900 dark:text-slate-100">Construire une pipeline shell</h3>
          <p className="text-sm text-slate-600 dark:text-slate-300 max-w-xl">
            Composez source, filtres et destination. Le shell enchaîne les commandes via <code>|</code> : chacune lit sur son stdin et écrit sur son stdout.
          </p>
        </div>
        <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-950/40 px-4 py-3 text-xs text-slate-600 dark:text-slate-300">
          <p>Astuce : activez <code>set -euo pipefail</code> dans vos scripts pour propager les erreurs dans les pipelines.</p>
        </div>
      </div>

      <div className="grid gap-4 lg:grid-cols-[240px_1fr_240px]">
        <div className="space-y-3">
          <h4 className="text-sm font-semibold text-slate-800 dark:text-slate-200">Source</h4>
          {sources.map((candidate) => (
            <button
              key={candidate.id}
              type="button"
              onClick={() => setSourceId(candidate.id)}
              className={`w-full rounded-xl border px-3 py-2 text-left text-sm transition ${
                candidate.id === sourceId
                  ? 'border-emerald-500 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300'
                  : 'border-slate-200 dark:border-slate-800 bg-white/40 dark:bg-slate-900/40 text-slate-600 dark:text-slate-300'
              }`}
            >
              <div className="font-semibold">{candidate.label}</div>
              <div className="text-xs text-slate-500 dark:text-slate-400">{candidate.description}</div>
            </button>
          ))}
        </div>

        <div>
          <h4 className="text-sm font-semibold text-slate-800 dark:text-slate-200 mb-2">Filtres (ordre d’exécution)</h4>
          <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
            {filters.map((filter) => {
              const active = selectedFilters.includes(filter.id)
              return (
                <button
                  key={filter.id}
                  type="button"
                  onClick={() => toggleFilter(filter.id)}
                  className={`rounded-xl border px-3 py-2 text-left text-sm transition ${
                    active
                      ? 'border-blue-500 bg-blue-500/10 text-blue-700 dark:text-blue-200'
                      : 'border-slate-200 dark:border-slate-800 bg-white/40 dark:bg-slate-900/40 text-slate-600 dark:text-slate-300'
                  }`}
                >
                  <div className="font-semibold">{filter.label}</div>
                  <div className="text-xs text-slate-500 dark:text-slate-400">{filter.description}</div>
                </button>
              )
            })}
          </div>
          <p className="mt-2 text-xs text-slate-500 dark:text-slate-400">L’ordre dépend des colonnes disponibles : <code>uniq -c</code> attend un flux trié.</p>
        </div>

        <div className="space-y-3">
          <h4 className="text-sm font-semibold text-slate-800 dark:text-slate-200">Destination</h4>
          {sinks.map((candidate) => (
            <button
              key={candidate.id}
              type="button"
              onClick={() => setSinkId(candidate.id)}
              className={`w-full rounded-xl border px-3 py-2 text-left text-sm transition ${
                candidate.id === sinkId
                  ? 'border-violet-500 bg-violet-500/10 text-violet-700 dark:text-violet-300'
                  : 'border-slate-200 dark:border-slate-800 bg-white/40 dark:bg-slate-900/40 text-slate-600 dark:text-slate-300'
              }`}
            >
              <div className="font-semibold">{candidate.label}</div>
              <div className="text-xs text-slate-500 dark:text-slate-400">{candidate.description}</div>
            </button>
          ))}
        </div>
      </div>

      <div className="space-y-3">
        <h4 className="text-sm font-semibold text-slate-800 dark:text-slate-200">Flux résultant</h4>
        <div className="rounded-2xl border border-dashed border-slate-300 dark:border-slate-700 bg-slate-100/70 dark:bg-slate-900/60 px-4 py-4 text-sm text-slate-700 dark:text-slate-200">
          <code className="break-words">{command}</code>
        </div>
        <AnimatePresence initial={false}>
          <motion.div
            layout
            className="flex flex-wrap gap-2"
          >
            {[source, ...orderedFilters, sink].map((item, index) => (
              <motion.span
                key={`${item.id}-${index}`}
                layout
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.95 }}
                className="rounded-full bg-slate-800/80 text-white px-3 py-1 text-xs font-medium"
              >
                {index === 0 && 'Source: '}
                {index === orderedFilters.length + 1 && 'Sortie: '}
                {item.label ?? item.command}
              </motion.span>
            ))}
          </motion.div>
        </AnimatePresence>
        <p className="text-xs text-slate-500 dark:text-slate-400">
          Conseil : encapsulez la pipeline dans une fonction shell pour la réutiliser et testez-la avec des jeux de données réduits avant de l’exécuter sur un gros fichier.
        </p>
      </div>
    </div>
  )
}
