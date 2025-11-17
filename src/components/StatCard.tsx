import { CountUp } from '@/components/animations/CountUp'
import { cn } from '@/lib/utils'

interface StatCardProps {
  /** Static value rendered without animation (fallback). */
  number?: string
  /** Numeric value animated on scroll. */
  value?: number
  prefix?: string
  suffix?: string
  label: string
  description: string
  className?: string
}

export function StatCard({
  number,
  value,
  prefix = '',
  suffix = '',
  label,
  description,
  className,
}: StatCardProps) {
  return (
    <div
      className={cn(
        'stat-card group relative overflow-hidden rounded-2xl border border-white/20 bg-gradient-to-br from-white/70 via-white/40 to-white/20 p-6 text-center shadow-lg transition-all duration-500 hover:-translate-y-1 hover:shadow-2xl dark:border-slate-700/60 dark:from-slate-900/70 dark:via-slate-900/40 dark:to-slate-900/20',
        'before:absolute before:inset-0 before:-z-10 before:translate-y-6 before:rounded-[28px] before:bg-gradient-to-br before:from-blue-500/10 before:via-transparent before:to-violet-500/10 before:opacity-0 before:transition-all before:duration-500 group-hover:before:translate-y-0 group-hover:before:opacity-100',
        className,
      )}
    >
      <div className="number text-4xl font-bold tracking-tight text-slate-900 dark:text-white">
        {value !== undefined ? (
          <span className="bg-gradient-to-r from-blue-500 to-violet-500 bg-clip-text text-transparent">
            <CountUp prefix={prefix} suffix={suffix} to={value} />
          </span>
        ) : (
          <span className="bg-gradient-to-r from-blue-500 to-violet-500 bg-clip-text text-transparent">
            {number}
          </span>
        )}
      </div>
      <div className="label mt-1 text-lg font-semibold text-slate-900 dark:text-white">
        {label}
      </div>
      <div className="description mt-3 text-sm leading-relaxed text-slate-600 transition-colors duration-500 group-hover:text-slate-700 dark:text-slate-400 dark:group-hover:text-slate-300">
        {description}
      </div>
    </div>
  )
}
