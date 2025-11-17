import { FeatureCard } from '@/components/FeatureCard'
import { registry, listModules } from '@/content/registry'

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
    case 'bases-sql':
      return (
        <svg xmlns="http://www.w3.org/2000/svg" className={base} fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 7v10c0 2.21 3.582 4 8 4s8-1.79 8-4V7M4 7c0 2.21 3.582 4 8 4s8-1.79 8-4M4 7c0-2.21 3.582-4 8-4s8 1.79 8 4" />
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

export const metadata = {
  title: 'Index des ressources — LearnCS',
  description: 'Toutes les pages ressources par module (L1 → L3)'
}

export default function ResourcesIndexPage() {
  const all = listModules()
  const withResources = all.filter(m => registry[m.id]?.Sections?.some(s => s.slug === 'ressources'))
  const groups: Record<'L1'|'L2'|'L3', typeof withResources> = {
    L1: withResources.filter(m => m.level === 'L1'),
    L2: withResources.filter(m => m.level === 'L2'),
    L3: withResources.filter(m => m.level === 'L3'),
  }

  const badgeClass = (lvl: 'L1'|'L2'|'L3') => lvl==='L1'
    ? 'bg-blue-100 text-blue-700 dark:bg-blue-900/40 dark:text-blue-200'
    : lvl==='L2'
    ? 'bg-violet-100 text-violet-700 dark:bg-violet-900/40 dark:text-violet-200'
    : 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/40 dark:text-emerald-200'

  return (
    <div className="space-y-12">
      <div className="text-center py-12">
        <h1 className="text-4xl font-bold mb-4 gradient-text">Index des ressources</h1>
        <p className="text-xl text-muted max-w-2xl mx-auto">Références, outils et bonnes pratiques pour chaque module.</p>
      </div>

      {(['L1','L2','L3'] as const).map(level => (
        groups[level].length ? (
          <section key={level} className="space-y-6">
            <div className="section-title">
              <h2>{level}</h2>
              <p className="text-muted">Modules de niveau {level}</p>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {groups[level].map(m => (
                <FeatureCard
                  key={m.id}
                  title={m.title}
                  description="Ressources du module"
                  icon={IconFor(m.id)}
                  href={`/modules/${m.id}/ressources`}
                  badge={m.level}
                  badgeClassName={badgeClass(m.level)}
                />
              ))}
            </div>
          </section>
        ) : null
      ))}
    </div>
  )
}

