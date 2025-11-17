"use client"
import { useEffect, useState } from 'react'

type Item = { id: string; text: string; level: number }

export function TOC({ containerId = 'content', minLevel = 2, inline = false }:{ containerId?: string; minLevel?: number; inline?: boolean }) {
  const [items, setItems] = useState<Item[]>([])
  const [active, setActive] = useState<string>('')
  useEffect(() => {
    const el = document.getElementById(containerId)
    if (!el) return
    const hs = el.querySelectorAll('h2, h3')
    const list: Item[] = []
    hs.forEach(h => {
      const id = (h as HTMLElement).id
      const anchor = h.querySelector('a')
      const raw = (anchor?.textContent || h.textContent || '')
      const text = raw.replace(/^#\s*/, '').trim()
      const level = h.tagName === 'H2' ? 2 : 3
      if (id) list.push({ id, text, level })
    })
    setItems(list)
    // scrollspy
    const obs = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter(e => e.isIntersecting)
          .sort((a,b) => (b.intersectionRatio - a.intersectionRatio))
        if (visible[0]?.target?.id) setActive(visible[0].target.id)
      },
      { rootMargin: '-20% 0px -60% 0px', threshold: [0, 1.0] }
    )
    hs.forEach(h => obs.observe(h))
    return () => obs.disconnect()
  }, [containerId, minLevel])

  if (!items.length) return null
  return (
    <nav
      aria-label="Sommaire"
      className={
        inline
          ? 'text-sm block'
          : 'text-sm sticky top-20 hidden lg:block print:hidden'
      }
    >
      <div className="font-medium mb-2 text-gray-700 dark:text-gray-300">Sommaire</div>
      <ul className="space-y-1 text-gray-600 dark:text-gray-400">
        {items.map(it => (
          <li key={it.id} className={it.level === 3 ? 'pl-3' : ''}>
            <a
              href={`#${it.id}`}
              className={`hover:text-blue-600 focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 rounded ${active===it.id?'text-blue-600 dark:text-blue-400':''}`}
            >
              {it.text}
            </a>
          </li>
        ))}
      </ul>
    </nav>
  )
}
