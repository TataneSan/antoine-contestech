"use client"
import type { ReactNode } from 'react'
import { MDXProvider } from '@mdx-js/react'
import { Pre } from '@/components/mdx/Pre'

function resolveHref(href: string, baseHref?: string) {
  if (!href) return href
  const lower = href.toLowerCase()
  if (lower.startsWith('http') || lower.startsWith('mailto:') || lower.startsWith('tel:') || href.startsWith('/') || href.startsWith('#')) {
    return href
  }
  if (!baseHref) return href
  try {
    const u = new URL(href, 'https://x' + (baseHref.startsWith('/') ? baseHref : '/' + baseHref))
    return u.pathname + u.search + u.hash
  } catch {
    return href
  }
}

export function MDXRenderer({ children, baseHref }: { children: ReactNode; baseHref?: string }) {
  function PurposeBlock({ text }:{ text:string }) {
    const rest = text.replace(/^\s*À quoi ça sert\s*:\s*/i, '')
    return (
      <div className="my-3 rounded-lg border border-blue-200 dark:border-blue-800 bg-blue-50/60 dark:bg-blue-900/20 p-3">
        <div className="text-xs font-semibold uppercase tracking-wide text-blue-700 dark:text-blue-300">À quoi ça sert</div>
        <p className="mt-1 text-[15px] leading-relaxed text-slate-800 dark:text-slate-100">{rest}</p>
      </div>
    )
  }
  const components = {
    h1: (p:any) => <h1 className="text-2xl font-semibold mt-6" {...p} />,
    h2: (p:any) => <h2 className="text-xl font-medium mt-4" {...p} />,
    // Use the same Pre wrapper as server MDX to preserve highlighting + toolbar
    pre: (p:any) => <Pre {...p} />,
    code: (p:any) => <code className="bg-[rgba(var(--code-inline-bg),0.5)] text-[rgb(var(--fg))] px-1 rounded" {...p} />,
    p: (p:any) => {
      const c = p.children
      const first = Array.isArray(c) ? c[0] : c
      if (typeof first === 'string' && /^\s*À quoi ça sert\s*:/i.test(first)) {
        const text = (Array.isArray(c) ? c.map(ch => typeof ch === 'string' ? ch : '').join('') : first) as string
        return <PurposeBlock text={text} />
      }
      return <p {...p} />
    },
    a: (p:any) => {
      const href = typeof p.href === 'string' ? resolveHref(p.href, baseHref) : p.href
      return <a {...p} href={href} />
    },
  }
  return <MDXProvider components={components as any}>{children}</MDXProvider>
}
