"use client"
import { toast } from '@/components/toast'

export function CopyAnchorLink({ id, label = 'Copier le lien' }: { id: string; label?: string }) {
  async function onCopy() {
    try {
      const url = `${window.location.origin}${window.location.pathname}#${id}`
      await navigator.clipboard.writeText(url)
      toast('Lien d’ancre copié')
    } catch {}
  }
  return (
    <button
      type="button"
      onClick={onCopy}
      className="ml-2 inline-flex items-center text-xs px-1.5 py-0.5 rounded bg-gray-200 hover:bg-gray-300 dark:bg-gray-800 dark:hover:bg-gray-700"
      aria-label={label}
      title={label}
    >
      <svg xmlns="http://www.w3.org/2000/svg" className="h-3.5 w-3.5" viewBox="0 0 24 24" fill="currentColor" aria-hidden>
        <path d="M16 2H8a2 2 0 00-2 2v4h2V4h8v8h-4v2h4a2 2 0 002-2V4a2 2 0 00-2-2z" />
        <path d="M4 10a2 2 0 00-2 2v8a2 2 0 002 2h8a2 2 0 002-2v-8a2 2 0 00-2-2H4zm0 10v-8h8v8H4z" />
      </svg>
      <span className="sr-only">{label}</span>
    </button>
  )
}
