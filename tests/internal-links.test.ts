import { describe, it, expect } from 'vitest'
import { readdir, readFile, stat } from 'node:fs/promises'
import { join, posix } from 'node:path'
import { catalog } from '../src/content/catalog'

async function walk(dir: string, acc: string[] = []) {
  for (const name of await readdir(dir, { withFileTypes: true })) {
    const p = join(dir, name.name)
    if (name.isDirectory()) await walk(p, acc)
    else if (name.isFile() && p.endsWith('.mdx')) acc.push(p)
  }
  return acc
}

function parseLinks(md: string) {
  const rx = /\[[^\]]+\]\(([^)]+)\)/g
  const out: string[] = []
  let m: RegExpExecArray | null
  while ((m = rx.exec(md))) out.push(m[1])
  return out
}

describe('Internal links resolve to known routes', () => {
  it('MDX links target known modules/sections or allowed docs', async () => {
    const files = await walk('src/content')
    const modules = new Set(catalog.map((c) => c.id))
    const sectionsByModule = new Map<string, Set<string>>()
    for (const c of catalog) sectionsByModule.set(c.id, new Set((c.sections || []).map((s) => s.slug)))

    const offenders: string[] = []

    for (const f of files) {
      const md = await readFile(f, 'utf8')
      const links = parseLinks(md)
      const mod = f.split(posix.sep).includes('src') ? f.split(posix.sep)[2] : ''
      // better: extract module id from path src/content/<module>/...
      const parts = f.split(/\/+|\\+/)
      const modIdx = parts.indexOf('content') + 1
      const moduleId = parts[modIdx]
      const sectionSet = sectionsByModule.get(moduleId || '') || new Set<string>()

      for (const href of links) {
        if (/^(https?:)?\/\//.test(href) || href.startsWith('mailto:') || href.startsWith('tel:') || href.startsWith('#')) continue
        if (href.startsWith('/docs')) {
          if (href === '/docs' || href === '/docs/security' || href === '/docs/vercel-deploy') continue
          // Skip unknown docs pages for now
          continue
        }
        if (href.startsWith('/modules/')) {
          const segs = href.replace(/^\/+/, '').split('/')
          const mid = segs[1]
          if (!modules.has(mid)) { offenders.push(`${f} -> ${href} (module inconnu)`); continue }
          const slug = segs[2]
          if (!slug) continue
          if (slug === 'slides' || slug === 'playgrounds') continue
          const known = (sectionsByModule.get(mid) || new Set()).has(slug)
          if (!known) offenders.push(`${f} -> ${href} (section inconnue)`)
          continue
        }
        if (href.startsWith('./') || href.startsWith('../')) {
          const rel = href.replace(/^\.\//, '').replace(/^\.\.\//, '')
          const base = rel.replace(/\/.+$/, '')
          const slug = rel.split('/').filter(Boolean).pop() || ''
          if (slug === 'index' || slug === 'slides') continue
          if (!sectionSet.has(slug)) offenders.push(`${f} -> ${href} (slug relatif inconnu pour ${moduleId})`)
          continue
        }
      }
    }

    if (offenders.length) throw new Error('Liens MDX internes invalides:\n' + offenders.join('\n'))
  })
})

