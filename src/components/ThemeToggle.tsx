"use client"
import { useEffect, useState } from 'react'

export function ThemeToggle() {
  const [dark, setDark] = useState(false)
  useEffect(() => {
    const saved = typeof window !== 'undefined' ? localStorage.getItem('theme') : null
    // Sombre par défaut si aucune préférence enregistrée
    const isDark = saved ? saved === 'dark' : true
    apply(isDark)
  }, [])
  function apply(d: boolean) {
    setDark(d)
    const root = document.documentElement
    root.classList.toggle('dark', d)
    try { localStorage.setItem('theme', d ? 'dark' : 'light') } catch {}
    window.dispatchEvent(new CustomEvent('theme-change', { detail: { dark: d } }))
  }
  return (
    <button
      className="inline-flex items-center justify-center gap-2 text-sm p-2 rounded-lg border border-gray-200 dark:border-slate-700 hover:bg-gray-50 dark:hover:bg-slate-800 transition-all duration-300 ease-in-out shadow-sm hover:shadow-md transform hover:-translate-y-0.5"
      onClick={() => apply(!dark)}
      aria-label="Basculer thème"
      title="Basculer thème"
    >
      <span className="w-5 h-5 relative">
        <span className={`absolute inset-0 transition-all duration-300 ease-in-out ${dark ? 'opacity-0 rotate-90 scale-90' : 'opacity-100 rotate-0 scale-100'}`}>
          {/* Sun */}
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor"><circle cx="12" cy="12" r="4" strokeWidth="1.5"/><path strokeWidth="1.5" d="M12 2v3M12 19v3M2 12h3M19 12h3M4.2 4.2l2.1 2.1M17.7 17.7l2.1 2.1M4.2 19.8l2.1-2.1M17.7 6.3l2.1-2.1"/></svg>
        </span>
        <span className={`absolute inset-0 transition-all duration-300 ease-in-out ${dark ? 'opacity-100 rotate-0 scale-100' : 'opacity-0 -rotate-90 scale-90'}`}>
          {/* Moon */}
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor"><path strokeWidth="1.5" d="M21 12.8A9 9 0 1 1 11.2 3 7 7 0 0 0 21 12.8Z"/></svg>
        </span>
      </span>
      <span className="hidden sm:inline font-medium">{dark ? 'Sombre' : 'Clair'}</span>
    </button>
  )
}
