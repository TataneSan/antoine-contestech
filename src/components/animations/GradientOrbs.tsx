"use client"
import { useId } from 'react'

export function GradientOrbs() {
  const id = useId()
  return (
    <div aria-hidden className="pointer-events-none absolute inset-0 overflow-hidden">
      <div className="absolute -top-32 -left-24 h-72 w-72 rounded-full bg-gradient-to-br from-blue-400/40 to-violet-500/40 blur-3xl animate-float-slow" />
      <div className="absolute top-1/3 -right-24 h-80 w-80 rounded-full bg-gradient-to-br from-emerald-400/30 to-blue-500/30 blur-3xl animate-float-slower" />
      <div className="absolute -bottom-24 left-1/4 h-64 w-64 rounded-full bg-gradient-to-br from-fuchsia-400/30 to-rose-500/30 blur-3xl animate-float" />
      {/* mask to soften edges on small screens */}
      <svg className="absolute inset-0 h-full w-full opacity-30" viewBox="0 0 800 600" role="presentation">
        <defs>
          <radialGradient id={`rg-${id}`} cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="white" stopOpacity="1" />
            <stop offset="100%" stopColor="white" stopOpacity="0" />
          </radialGradient>
        </defs>
        <rect x="0" y="0" width="800" height="600" fill={`url(#rg-${id})`} />
      </svg>
    </div>
  )
}

