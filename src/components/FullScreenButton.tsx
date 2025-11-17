"use client"
import { useEffect, useState } from 'react'

export function FullScreenButton() {
  const [isFs, setIsFs] = useState(false)
  useEffect(() => {
    function onChange() { setIsFs(!!document.fullscreenElement) }
    document.addEventListener('fullscreenchange', onChange)
    return () => document.removeEventListener('fullscreenchange', onChange)
  }, [])
  async function toggle() {
    try {
      if (!document.fullscreenElement) await document.documentElement.requestFullscreen()
      else await document.exitFullscreen()
    } catch {}
  }
  return (
    <button
      type="button"
      onClick={toggle}
      className="btn print:hidden"
      aria-label={isFs ? 'Quitter le plein écran' : 'Activer le plein écran'}
      title={isFs ? 'Quitter le plein écran' : 'Activer le plein écran'}
    >
      {isFs ? 'Quitter plein écran' : 'Plein écran'}
    </button>
  )
}

