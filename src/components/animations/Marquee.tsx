import { HTMLAttributes } from 'react'
import clsx from 'clsx'

type Props = HTMLAttributes<HTMLDivElement> & {
  speed?: 'slow' | 'normal' | 'fast'
}

export function Marquee({ className, children, speed = 'normal', ...rest }: Props) {
  const speedClass = speed === 'slow' ? 'animate-marquee-slow' : speed === 'fast' ? 'animate-marquee-fast' : 'animate-marquee'
  return (
    <div className={clsx('relative overflow-hidden', className)} {...rest}>
      <div className={clsx('flex gap-8 whitespace-nowrap will-change-transform', speedClass)}>
        <div className="flex gap-8 items-center" aria-hidden>{children}</div>
        <div className="flex gap-8 items-center" aria-hidden>{children}</div>
      </div>
    </div>
  )
}

