"use client"
import { toast } from '@/components/toast'

export function CopyLinkButton({ label = 'Copier le lien' }: { label?: string }) {
  async function onCopy() {
    try {
      await navigator.clipboard.writeText(window.location.href)
      toast('Lien copié')
    } catch {}
  }
  return (
    <button
      type="button"
      onClick={onCopy}
      className="btn print:hidden"
      aria-label={label}
      title={label}
    >
      Copier le lien
    </button>
  )
}
