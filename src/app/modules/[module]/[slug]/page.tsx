import { registry } from '@/content/registry'
import { TOC } from '@/components/TOC'
import { notFound } from 'next/navigation'
import { MDXRenderer } from '@/components/MDXRenderer'
import { Breadcrumbs } from '@/components/Breadcrumbs'
import { CopyLinkButton } from '@/components/CopyLinkButton'
import { ProgressTracker } from '@/components/ProgressTracker'
import type { Metadata } from 'next'

export function generateMetadata({ params }: { params: { module: string, slug: string } }): Metadata {
  const mod = registry[params.module]
  const section = mod?.Sections?.find(s => s.slug === params.slug)
  if (!mod || !section) return { title: 'Section introuvable — LearnCS' }
  return {
    title: `${section.title} — ${mod.title} — LearnCS`,
    description: `${mod.title} — ${section.title}`,
    alternates: { canonical: `/modules/${mod.id}/${section.slug}` },
  }
}

export default function SectionPage({ params }: { params: { module: string, slug: string } }) {
  const mod = registry[params.module]
  const section = mod?.Sections?.find(s => s.slug === params.slug)
  if (!section) return notFound()
  const C = section.Component
  const sections = mod.Sections || []
  const idx = sections.findIndex(s => s.slug === params.slug)
  const prev = idx > 0 ? sections[idx - 1] : null
  const next = idx >= 0 && idx < sections.length - 1 ? sections[idx + 1] : null
  return (
    <div className="grid lg:grid-cols-[1fr_260px] gap-8">
      <article id="content" className="prose max-w-none dark:prose-invert">
        <div className="flex items-center justify-between gap-3">
          <Breadcrumbs items={[{ label: 'Accueil', href: '/' }, { label: 'Documentation', href: '/docs' }, { label: mod.title, href: `/modules/${mod.id}`, badge: mod.level, badgeClassName: mod.level==='L1'?'bg-blue-100 text-blue-700 dark:bg-blue-900/40 dark:text-blue-200':mod.level==='L2'?'bg-violet-100 text-violet-700 dark:bg-violet-900/40 dark:text-violet-200':'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/40 dark:text-emerald-200' }, { label: section.title }]} />
          <CopyLinkButton />
        </div>
        <h1>{section.title}</h1>
        <ProgressTracker itemId={`${mod.id}/${section.slug}`} />
        {/* TOC inline for mobile */}
        <div className="block lg:hidden print:block border rounded p-3 mb-4 bg-white dark:bg-slate-900">
          <TOC containerId="content" inline />
        </div>
        <MDXRenderer baseHref={`/modules/${mod.id}/`}>
          <C />
        </MDXRenderer>
        <hr />
        <nav aria-label="Navigation de section" className="flex items-center justify-between text-sm mt-6">
          {prev ? (
            <a className="btn" href={`/modules/${mod.id}/${prev.slug}`}>← {prev.title}</a>
          ) : <span />}
          {next ? (
            <a className="btn btn-primary" href={`/modules/${mod.id}/${next.slug}`}>{next.title} →</a>
          ) : <span />}
        </nav>
      </article>
      <TOC containerId="content" />
    </div>
  )
}
