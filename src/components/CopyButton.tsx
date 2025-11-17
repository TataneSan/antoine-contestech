"use client"
import { toast } from '@/components/toast'

export function CopyButton({ text }:{ text: string }) {
  async function onCopy() {
    try {
      await navigator.clipboard.writeText(text || '')
      toast('Code copié')
    } catch {}
  }
  return (
    <button
      type="button"
      onClick={onCopy}
      className="px-1.5 py-0.5 rounded bg-gray-200 hover:bg-gray-300 dark:bg-gray-800 dark:hover:bg-gray-700"
      aria-label="Copier le code"
      title="Copier le code"
    >
      Copier
    </button>
  )
}
