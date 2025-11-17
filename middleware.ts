import { NextResponse } from 'next/server'
import type { NextRequest } from 'next/server'
import { catalog } from './src/content/catalog'

// Build lookup maps at module load
const moduleIds = new Set(catalog.map(c => c.id))
const slugToModule = new Map<string, string | null>()
for (const m of catalog) {
  for (const s of m.sections || []) {
    const prev = slugToModule.get(s.slug)
    if (!prev) slugToModule.set(s.slug, m.id)
    else if (prev !== m.id) slugToModule.set(s.slug, null) // ambiguous, disable redirect
  }
}

export function middleware(req: NextRequest) {
  const url = new URL(req.url)
  const { pathname, search } = url
  // normalize: strip trailing slash except root
  const path = pathname.replace(/\/$/, '')

  // Redirect /modules/<sectionSlug> → /modules/<moduleId>/<sectionSlug>
  if (path.startsWith('/modules/')) {
    const rest = path.slice('/modules/'.length)
    if (rest && !rest.includes('/')) {
      const slug = rest
      if (!moduleIds.has(slug)) {
        const mod = slugToModule.get(slug)
        if (mod) {
          const dest = `${url.origin}/modules/${mod}/${slug}${search || ''}`
          return NextResponse.redirect(dest, 308)
        }
      }
    }
  }
  return NextResponse.next()
}

export const config = {
  matcher: ['/modules/:path*'],
}

