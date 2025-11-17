import { CtaSection } from '@/components/CtaSection'
import { listModules } from '@/content/registry'
import { LevelFilter } from '@/components/LevelFilter'

function IconFor(id: string) {
  const base = 'h-6 w-6'
  switch (id) {
    case 'algo-pensee-computationnelle':
    case 'algo-avances':
      return (
        <svg xmlns="http://www.w3.org/2000/svg" className={base} fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 20l4-16m4 4l4 4-4 4M6 16l-4-4 4-4" />
        </svg>
      )
    case 'structures-donnees':
      return (
        <svg xmlns="http://www.w3.org/2000/svg" className={base} fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 7v10c0 2.21 3.582 4 8 4s8-1.79 8-4V7M4 7c0 2.21 3.582 4 8 4s8-1.79 8-4M4 7c0-2.21 3.582-4 8-4s8 1.79 8 4" />
        </svg>
      )
    case 'bases-sql':
      return (
        <svg xmlns="http://www.w3.org/2000/svg" className={base} fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 7v10c0 2.21 3.582 4 8 4s8-1.79 8-4V7M4 7c0 2.21 3.582 4 8 4s8-1.79 8-4M4 7c0-2.21 3.582-4 8-4s8 1.79 8 4m0 5c0 2.21-3.582 4-8 4s-8-1.79-8-4" />
        </svg>
      )
    case 'prog-python':
      return (
        <svg xmlns="http://www.w3.org/2000/svg" className={base} fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 7h6m0 10v-3m-3 3h.01M9 17h.01M9 14h.01M12 14h.01M15 11h.01M12 11h.01M9 11h.01M7 21h10a2 2 0 002-2V5a2 2 0 00-2-2H7a2 2 0 00-2 2v14a2 2 0 002 2z" />
        </svg>
      )
    default:
      return (
        <svg xmlns="http://www.w3.org/2000/svg" className={base} fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
        </svg>
      )
  }
}

export default function DocsPage() {
  const modules = listModules()
  return (
    <div className="space-y-12">
      <div className="text-center py-12">
        <h1 className="text-4xl font-bold mb-4 gradient-text">Documentation</h1>
        <p className="text-xl text-muted max-w-2xl mx-auto mb-6">Explorez nos modules. Filtrez par niveau L1 → L3.</p>
        <a
          href="/resources"
          className="inline-flex items-center justify-center rounded-lg text-sm font-medium transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 ring-offset-background transform hover:-translate-y-0.5 active:translate-y-0 border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 hover:bg-slate-50 dark:hover:bg-slate-700 shadow-sm hover:shadow-md h-10 px-6"
        >
          Index des ressources
        </a>
      </div>
      <LevelFilter items={modules as any} />

      <CtaSection
        title="Vous ne trouvez pas ce que vous cherchez ?"
        description="Notre documentation est en constante évolution. Suggérez un sujet ou contribuez !"
        buttonText="Contribuer"
        buttonHref="mailto:antoine.contes@etu.unice.fr"
      />
    </div>
  )
}
