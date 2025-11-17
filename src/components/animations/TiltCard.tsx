"use client"
import { HTMLAttributes, useRef } from 'react'
import clsx from 'clsx'

type Props = HTMLAttributes<HTMLDivElement> & {
  maxTilt?: number // degrees
  glare?: boolean
}

export function TiltCard({ className, children, maxTilt = 8, glare = true, ...rest }: Props) {
  const ref = useRef<HTMLDivElement>(null)

  const handleMove = (e: React.MouseEvent) => {
    const el = ref.current
    if (!el) return
    const rect = el.getBoundingClientRect()
    const px = (e.clientX - rect.left) / rect.width
    const py = (e.clientY - rect.top) / rect.height
    const rx = (py - 0.5) * (maxTilt * 2)
    const ry = (0.5 - px) * (maxTilt * 2)
    el.style.transform = `rotateX(${rx}deg) rotateY(${ry}deg) translateZ(0)`
    if (glare) {
      el.style.setProperty('--glare-x', `${px * 100}%`)
      el.style.setProperty('--glare-y', `${py * 100}%`)
    }
  }

  const reset = () => {
    const el = ref.current
    if (!el) return
    el.style.transform = 'rotateX(0deg) rotateY(0deg) translateZ(0)'
  }

  return (
    <div
      ref={ref}
      className={clsx(
        'relative will-change-transform transition-transform duration-150 ease-out [transform-style:preserve-3d]',
        glare && 'after:content-[""] after:absolute after:inset-0 after:rounded-xl after:pointer-events-none after:bg-[radial-gradient(circle_at_var(--glare-x,_50%)_var(--glare-y,_50%),_rgba(255,255,255,.25),_transparent_60%)]',
        className,
      )}
      onMouseMove={handleMove}
      onMouseLeave={reset}
      {...rest}
    >
      {children}
    </div>
  )
}

