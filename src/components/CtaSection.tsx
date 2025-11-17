import { Button } from '@/components/ui/button'
import Link from 'next/link'
import { cn } from '@/lib/utils'

interface CtaSectionProps {
  title: string
  description: string
  buttonText: string
  buttonHref: string
  className?: string
}

export function CtaSection({ title, description, buttonText, buttonHref, className }: CtaSectionProps) {
  return (
    <section className={cn(
      "cta-section text-center p-8 rounded-3xl bg-gradient-to-r from-blue-500/10 to-violet-500/10 backdrop-blur-sm border border-white/20 dark:border-slate-700/50 shadow-xl transition-all duration-300 hover:shadow-2xl",
      className
    )}>
      <h2 className="text-3xl font-bold mb-4 bg-gradient-to-r from-blue-600 to-violet-600 bg-clip-text text-transparent">
        {title}
      </h2>
      <p className="text-muted max-w-2xl mx-auto mb-6 text-lg">
        {description}
      </p>
      <Button asChild size="lg" className="px-8 py-3 text-lg bg-gradient-to-r from-blue-500 to-violet-500 hover:from-blue-600 hover:to-violet-600">
        <Link href={buttonHref}>{buttonText}</Link>
      </Button>
    </section>
  )
}