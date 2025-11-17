import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '@/components/ui/card'
import { cn } from '@/lib/utils'

interface FeatureCardProps {
  title: string
  description: string
  icon: React.ReactNode
  href?: string
  className?: string
  badge?: string
  badgeClassName?: string
  footnote?: string
}

export function FeatureCard({ title, description, icon, href, className, badge, badgeClassName, footnote }: FeatureCardProps) {
  return (
    <Card 
      href={href} 
      className={cn(
        "feature-card group relative overflow-hidden rounded-2xl border border-white/20 bg-white/70 p-0 text-left shadow-lg transition-all duration-500 hover:-translate-y-1 hover:shadow-2xl backdrop-blur-sm dark:border-slate-800 dark:bg-slate-900/60",
        "before:absolute before:inset-0 before:-z-10 before:translate-y-6 before:rounded-[28px] before:bg-gradient-to-br before:from-blue-500/10 before:via-transparent before:to-violet-500/10 before:opacity-0 before:transition-all before:duration-500 hover:before:translate-y-0 hover:before:opacity-100",
        className
      )}
    >
      <CardHeader>
        <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-blue-100 to-violet-100 dark:from-blue-900/50 dark:to-violet-900/50 flex items-center justify-center text-blue-600 dark:text-blue-400 mb-4 group-hover:scale-110 transition-transform duration-300">
          {icon}
        </div>
        <div className="flex items-start justify-between gap-3">
          <CardTitle className="text-xl">{title}</CardTitle>
          {badge && (
            <span className={cn("px-2 py-0.5 rounded-full text-xs font-semibold bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-200 badge-ring", badgeClassName)}>
              {badge}
            </span>
          )}
        </div>
        <CardDescription>{description}</CardDescription>
      </CardHeader>
      <CardContent>
        <div className="min-h-[3.5rem] flex items-center text-sm leading-relaxed text-slate-600 transition-colors duration-300 group-hover:text-slate-700 dark:text-slate-400 dark:group-hover:text-slate-300">
          {footnote ?? 'Contenu interactif disponible'}
        </div>
      </CardContent>
    </Card>
  )
}
