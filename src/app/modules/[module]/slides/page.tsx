import { registry } from '@/content/registry'
import { TOC } from '@/components/TOC'
import { notFound } from 'next/navigation'
import { MDXRenderer } from '@/components/MDXRenderer'
import { Breadcrumbs } from '@/components/Breadcrumbs'
import { PrintButton } from '@/components/PrintButton'
import { CopyLinkButton } from '@/components/CopyLinkButton'
import { FullScreenButton } from '@/components/FullScreenButton'
import type { Metadata } from 'next'

export function generateMetadata({ params }: { params:{ module:string } }): Metadata {
  const mod = registry[params.module]
  if (!mod?.Slides) return { title: 'Slides introuvables — LearnCS' }
  return {
    title: `Slides — ${mod.title} — LearnCS`,
    description: `Slides du module ${mod.title}`,
    alternates: { canonical: `/modules/${mod.id}/slides` },
  }
}

export default function SlidesPage({ params }: { params:{ module:string }}) {
  const mod = registry[params.module]
  if (!mod?.Slides) return notFound()
  const Slides = mod.Slides
  return (
    <div className="slides-print grid lg:grid-cols-[1fr_260px] gap-8">
      <article id="content" className="prose max-w-none dark:prose-invert">
        <div className="flex items-center justify-between gap-3">
          <Breadcrumbs items={[{ label: 'Accueil', href: '/' }, { label: 'Documentation', href: '/docs' }, { label: mod.title, href: `/modules/${mod.id}`, badge: mod.level, badgeClassName: mod.level==='L1'?'bg-blue-100 text-blue-700 dark:bg-blue-900/40 dark:text-blue-200':mod.level==='L2'?'bg-violet-100 text-violet-700 dark:bg-violet-900/40 dark:text-violet-200':'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/40 dark:text-emerald-200' }, { label: 'Slides' }]} />
          <div className="flex items-center gap-2">
            <CopyLinkButton />
            <FullScreenButton />
            <PrintButton />
          </div>
        </div>
        <div className="block lg:hidden print:block border rounded p-3 mb-4 bg-white dark:bg-slate-900">
          <TOC containerId="content" inline />
        </div>
        <MDXRenderer baseHref={`/modules/${mod.id}/`}>
          <Slides />
        </MDXRenderer>
      </article>
      <TOC containerId="content" />
    </div>
  )
}
