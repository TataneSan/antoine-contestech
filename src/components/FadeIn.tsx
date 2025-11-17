"use client"
import { PropsWithChildren, useEffect, useRef } from 'react'

export function FadeIn({ children, delay = 0 }:{ children: any, delay?: number }) {
  const ref = useRef<HTMLDivElement>(null)
  useEffect(() => {
    const el = ref.current
    if (!el) return
    const obs = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) {
        el.style.transition = 'opacity 700ms ease, transform 700ms ease'
        el.style.transitionDelay = `${delay}ms`
        el.style.opacity = '1'
        el.style.transform = 'translateY(0)'
        obs.disconnect()
      }
    }, { threshold: 0.1 })
    el.style.opacity = '0'
    el.style.transform = 'translateY(8px)'
    obs.observe(el)
    return () => obs.disconnect()
  }, [delay])
  return <div ref={ref}>{children}</div>
}

