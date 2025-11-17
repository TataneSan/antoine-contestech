import { FeatureCard } from '@/components/FeatureCard'
import { registry, listModules } from '@/content/registry'

export const metadata = {
  title: 'Mini‑projets — LearnCS',
  description: 'Index des mini‑projets proposés par module.',
  alternates: { canonical: '/examples' },
}

export default function ExamplesIndex() {
  const mods = listModules()
  const items = mods
    .map((m) => ({
      id: m.id,
      title: m.title,
      level: m.level,
      mini: (registry as any)[m.id]?.miniProject as { title: string; href: string } | undefined,
    }))
    .filter((x) => !!x.mini)

  return (
    <div className="space-y-8">
      <div className="text-center py-8">
        <h1 className="text-4xl font-bold mb-2 gradient-text">Mini‑projets</h1>
        <p className="text-muted text-lg">Mettez en pratique les notions vues en cours</p>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {items.map((it) => (
          <FeatureCard
            key={it.id}
            title={it.mini!.title}
            description={it.title}
            icon={
              <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" viewBox="0 0 24 24" fill="currentColor">
                <path d="M4 3h16a1 1 0 011 1v12a1 1 0 01-1 1h-6l-4 4v-4H4a1 1 0 01-1-1V4a1 1 0 011-1z" />
              </svg>
            }
            href={it.mini!.href}
            badge={it.level}
            badgeClassName={
              it.level === 'L1'
                ? 'bg-blue-100 text-blue-700 dark:bg-blue-900/40 dark:text-blue-200'
                : it.level === 'L2'
                ? 'bg-violet-100 text-violet-700 dark:bg-violet-900/40 dark:text-violet-200'
                : 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/40 dark:text-emerald-200'
            }
          />
        ))}
      </div>
    </div>
  )
}

