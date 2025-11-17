"use client"
import { useEffect, useRef, useState } from 'react'

type Props = {
  to: number
  duration?: number // ms
  prefix?: string
  suffix?: string
}

export function CountUp({ to, duration = 1200, prefix = '', suffix = '' }: Props) {
  const [val, setVal] = useState(0)
  const ref = useRef<HTMLSpanElement>(null)

  useEffect(() => {
    const el = ref.current
    if (!el) return
    let raf = 0
    let start: number | null = null
    const obs = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) {
        const step = (t: number) => {
          if (start === null) start = t
          const p = Math.min(1, (t - start) / duration)
          const eased = 1 - Math.pow(1 - p, 3)
          setVal(Math.round(to * eased))
          if (p < 1) raf = requestAnimationFrame(step)
        }
        raf = requestAnimationFrame(step)
        obs.disconnect()
      }
    }, { threshold: 0.4 })
    obs.observe(el)
    return () => { cancelAnimationFrame(raf); obs.disconnect() }
  }, [to, duration])

  return <span ref={ref}>{prefix}{val}{suffix}</span>
}

