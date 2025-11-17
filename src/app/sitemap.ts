import type { MetadataRoute } from 'next'
import { listModules } from '@/content/registry'
import fs from 'node:fs'
import path from 'node:path'

export default function sitemap(): MetadataRoute.Sitemap {
  const base = (process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000').replace(/\/$/, '')
  const now = new Date()

  const core: MetadataRoute.Sitemap = [
    { url: `${base}/`, lastModified: now },
    { url: `${base}/docs`, lastModified: now },
    { url: `${base}/about`, lastModified: now },
    { url: `${base}/playgrounds`, lastModified: now },
  ]

  const mods = listModules()
  const slugOverrides: Record<string, Record<string, string>> = {
    'bases-sql': { 'agg': 'aggregation' },
    'compilation-wasm': { 'limits': 'limitations' },
  }
  const contentDir = path.join(process.cwd(), 'src', 'content')
  const modUrls: MetadataRoute.Sitemap = mods.flatMap((m) => {
    const urls: MetadataRoute.Sitemap = [
      { url: `${base}/modules/${m.id}`, lastModified: now },
      { url: `${base}/modules/${m.id}/slides`, lastModified: now },
      { url: `${base}/modules/${m.id}/playgrounds`, lastModified: now },
    ]
    const dir = path.join(contentDir, m.id)
    if (fs.existsSync(dir)) {
      const files = fs.readdirSync(dir).filter(f => f.endsWith('.mdx') && f !== 'index.mdx' && f !== 'slides.mdx')
      for (const f of files) {
        const baseSlug = f.replace(/\.mdx$/, '')
        const slug = (slugOverrides[m.id] && slugOverrides[m.id][baseSlug]) || baseSlug
        urls.push({ url: `${base}/modules/${m.id}/${slug}`, lastModified: now })
      }
    }
    return urls
  })

  return [...core, ...modUrls]
}
