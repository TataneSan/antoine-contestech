"use client"
import { useEffect, useMemo, useState } from 'react'

const STORAGE_KEY = 'learncs-progress@v1'
const STORAGE_EVENT = 'learncs-progress:update'

type ProgressStatus = 'none' | 'review' | 'understood'

interface ProgressTrackerProps {
  itemId: string
  title?: string
  showExportButton?: boolean
  className?: string
}

const STATUS_OPTIONS: { value: ProgressStatus; label: string; description: string }[] = [
  { value: 'none', label: 'À faire', description: 'Pas encore travaillé' },
  { value: 'review', label: 'À revoir', description: 'Vu, mais à retravailler' },
  { value: 'understood', label: 'Compris', description: 'Je suis à l’aise' },
]

type ProgressMap = Record<string, ProgressStatus>

function readStorage(): ProgressMap {
  if (typeof window === 'undefined') return {}
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY)
    if (!raw) return {}
    const parsed = JSON.parse(raw)
    if (!parsed || typeof parsed !== 'object') return {}
    return parsed as ProgressMap
  } catch {
    return {}
  }
}

function writeStorage(map: ProgressMap) {
  if (typeof window === 'undefined') return
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(map))
    window.dispatchEvent(new CustomEvent(STORAGE_EVENT, { detail: map }))
  } catch {
    /* ignore quota errors */
  }
}

export function ProgressTracker({ itemId, title = 'Progression', showExportButton, className }: ProgressTrackerProps) {
  const [status, setStatus] = useState<ProgressStatus>('none')
  const [ready, setReady] = useState(false)

  useEffect(() => {
    const map = readStorage()
    setStatus(map[itemId] ?? 'none')
    setReady(true)
  }, [itemId])

  useEffect(() => {
    function onUpdate(event: Event) {
      if ('detail' in event && typeof event.detail === 'object' && event.detail) {
        const next = (event as CustomEvent<ProgressMap>).detail
        if (itemId in next) setStatus(next[itemId])
      } else {
        const map = readStorage()
        if (itemId in map) setStatus(map[itemId])
      }
    }
    window.addEventListener(STORAGE_EVENT, onUpdate as EventListener)
    window.addEventListener('storage', onUpdate as EventListener)
    return () => {
      window.removeEventListener(STORAGE_EVENT, onUpdate as EventListener)
      window.removeEventListener('storage', onUpdate as EventListener)
    }
  }, [itemId])

  function updateStatus(next: ProgressStatus) {
    setStatus(next)
    const map = readStorage()
    if (next === 'none') delete map[itemId]
    else map[itemId] = next
    writeStorage(map)
  }

  const description = useMemo(() => STATUS_OPTIONS.find(opt => opt.value === status)?.description ?? '', [status])

  return (
    <section
      className={`rounded-2xl border border-slate-200 bg-white/70 p-4 text-sm shadow-sm dark:border-slate-700 dark:bg-slate-900/70 ${className ?? ''}`.trim()}
      aria-live="polite"
    >
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-sm font-semibold text-slate-900 dark:text-slate-100">{title}</h2>
          {ready && description && (
            <p className="text-xs text-slate-500 dark:text-slate-400">{description}</p>
          )}
        </div>
        {showExportButton && <ProgressExportButton />}
      </div>
      <div className="mt-3 grid gap-2 sm:grid-cols-3">
        {STATUS_OPTIONS.map(opt => (
          <button
            key={opt.value}
            type="button"
            className={`rounded-xl border px-3 py-2 text-left transition ${
              status === opt.value
                ? 'border-blue-500 bg-blue-50 text-blue-700 dark:border-blue-400 dark:bg-blue-900/30 dark:text-blue-200'
                : 'border-slate-200 text-slate-600 hover:border-blue-300 hover:text-blue-600 dark:border-slate-700 dark:text-slate-300 dark:hover:border-blue-400'
            }`}
            aria-pressed={status === opt.value}
            onClick={() => updateStatus(opt.value)}
          >
            <div className="font-medium">{opt.label}</div>
            <div className="text-xs opacity-80">{opt.description}</div>
          </button>
        ))}
      </div>
      {status !== 'none' && (
        <button
          type="button"
          className="mt-3 text-xs text-slate-400 underline decoration-dotted underline-offset-4 hover:text-slate-600 dark:text-slate-500 dark:hover:text-slate-300"
          onClick={() => updateStatus('none')}
        >
          Réinitialiser
        </button>
      )}
    </section>
  )
}

export function ProgressExportButton() {
  function handleExport() {
    const map = readStorage()
    const payload = {
      generatedAt: new Date().toISOString(),
      items: map,
    }
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' })
    const url = URL.createObjectURL(blob)
    const link = document.createElement('a')
    link.href = url
    link.download = 'learncs-progress.json'
    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)
    URL.revokeObjectURL(url)
  }

  return (
    <button
      type="button"
      className="inline-flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-600 shadow-sm transition hover:border-blue-400 hover:text-blue-600 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300 dark:hover:border-blue-400"
      onClick={handleExport}
    >
      Exporter
    </button>
  )
}
