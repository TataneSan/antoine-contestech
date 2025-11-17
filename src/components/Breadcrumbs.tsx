import Link from 'next/link'

type Crumb = { label: string; href?: string; badge?: string; badgeClassName?: string }

export function Breadcrumbs({ items }: { items: Crumb[] }) {
  return (
    <nav aria-label="Fil d'Ariane" className="text-sm text-muted mb-2">
      <ol className="flex flex-wrap items-center gap-1">
        {items.map((it, idx) => (
          <li key={idx} className="flex items-center gap-1">
            {idx > 0 && <span className="text-slate-300 dark:text-slate-600">/</span>}
            <span className="flex items-center gap-2">
              {it.href ? (
                <Link href={it.href} className="hover:underline">
                  {it.label}
                </Link>
              ) : (
                <span aria-current="page" className="text-slate-700 dark:text-slate-300">{it.label}</span>
              )}
              {it.badge && (
                <span className={`px-1.5 py-0.5 rounded text-[10px] leading-none font-semibold bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-200 badge-ring ${it.badgeClassName||''}`}>
                  {it.badge}
                </span>
              )}
            </span>
          </li>
        ))}
      </ol>
    </nav>
  )
}
