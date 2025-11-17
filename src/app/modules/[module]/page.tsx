import { registry, listModules } from '@/content/registry'
import { TOC } from '@/components/TOC'
import { notFound } from 'next/navigation'
import { MDXRenderer } from '@/components/MDXRenderer'
import { Breadcrumbs } from '@/components/Breadcrumbs'
import { CopyLinkButton } from '@/components/CopyLinkButton'
import { ProgressTracker } from '@/components/ProgressTracker'
import type { Metadata } from 'next'

export function generateMetadata({ params }: { params: { module: string } }): Metadata {
  const mod = listModules().find(m => m.id === params.module)
  if (!mod) return { title: 'Module introuvable — LearnCS' }
  return {
    title: `${mod.title} — LearnCS`,
    description: `Module ${mod.level} — ${mod.title}`,
    alternates: { canonical: `/modules/${mod.id}` },
  }
}

export default function ModulePage({ params }: { params: { module: string } }) {
  const mod = registry[params.module]
  if (!mod) return notFound()
  const Intro = mod.Intro!
  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between gap-3">
        <Breadcrumbs items={[{ label: 'Accueil', href: '/' }, { label: 'Documentation', href: '/docs' }, { label: mod.title, badge: mod.level, badgeClassName: mod.level==='L1'?'bg-blue-100 text-blue-700 dark:bg-blue-900/40 dark:text-blue-200':mod.level==='L2'?'bg-violet-100 text-violet-700 dark:bg-violet-900/40 dark:text-violet-200':'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/40 dark:text-emerald-200' }]} />
        <CopyLinkButton />
      </div>
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-semibold">{mod.title} <span className="text-sm text-gray-500">({mod.level})</span></h1>
        <div className="text-sm space-x-2">
          <a className="px-3 py-1 rounded bg-blue-600 text-white hover:bg-blue-700 transition" href={`/modules/${params.module}/slides`}>Slides</a>
          <a className="px-3 py-1 rounded border border-gray-300 dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-slate-800 transition" href={`/modules/${params.module}/playgrounds`}>Playgrounds</a>
        </div>
      </div>
      <ProgressTracker itemId={mod.id} title="Progression du module" showExportButton />
      {/* TOC inline for mobile */}
      <div className="block lg:hidden print:block border rounded p-3 bg-white dark:bg-slate-900">
        <TOC containerId="content" inline />
      </div>
      <div className="grid lg:grid-cols-[1fr_260px] gap-8">
        <article id="content" className="prose max-w-none dark:prose-invert">
          <MDXRenderer baseHref={`/modules/${params.module}/`}>
            <Intro />
          </MDXRenderer>
        </article>
        <TOC containerId="content" />
      </div>
      <section className="space-y-2">
        <h2 className="text-xl font-medium">Sections</h2>
        <ul className="grid sm:grid-cols-2 gap-2">
          {mod.Sections?.map(s => (
            <li key={s.slug}>
              <a
                className="group flex items-center justify-between gap-3 border rounded px-3 py-2 hover:bg-gray-50 dark:hover:bg-slate-800 transition-colors"
                href={`/modules/${params.module}/${s.slug}`}
              >
                <span className="truncate">{s.title}</span>
                <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4 text-gray-400 group-hover:text-gray-600 dark:group-hover:text-gray-300 transition" viewBox="0 0 24 24" fill="currentColor">
                  <path d="M9.29 6.71a1 1 0 011.42 0l4.59 4.59a1 1 0 010 1.41l-4.59 4.59a1 1 0 01-1.42-1.41L12.17 12 9.29 9.12a1 1 0 010-1.41z" />
                </svg>
              </a>
            </li>
          ))}
        </ul>
      </section>
      {mod.miniProject && (
        <section>
          <h2 className="text-xl font-medium">Mini-projet</h2>
          <a className="text-blue-600 underline" href={mod.miniProject.href}>{mod.miniProject.title}</a>
        </section>
      )}
    </div>
  )
}
