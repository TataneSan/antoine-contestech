"use client"
import { useEffect, useState } from 'react'

type T = { id: number; message: string }

export function Toaster() {
  const [toasts, setToasts] = useState<T[]>([])
  useEffect(() => {
    function onToast(e: any) {
      const id = Date.now() + Math.random()
      const message = e?.detail?.message || ''
      const timeout = e?.detail?.timeout ?? 2000
      setToasts((xs) => xs.concat({ id, message }))
      const t = setTimeout(() => setToasts((xs) => xs.filter((x) => x.id !== id)), timeout)
      return () => clearTimeout(t)
    }
    window.addEventListener('toast', onToast as any)
    return () => window.removeEventListener('toast', onToast as any)
  }, [])
  if (!toasts.length) return null
  return (
    <div className="fixed bottom-4 right-4 z-[100] space-y-2">
      {toasts.map((t) => (
        <div
          key={t.id}
          role="status"
          aria-live="polite"
          className="px-3 py-2 rounded-md bg-slate-900 text-white shadow-lg border border-slate-800 text-sm"
        >
          {t.message}
        </div>
      ))}
    </div>
  )
}

