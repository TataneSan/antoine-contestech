"use client"
import { useState, useEffect, Children, isValidElement, ReactNode } from 'react'
import { usePathname } from 'next/navigation'

type StepAnimationVariant =
  | 'auto'
  | 'default'
  | 'systems'
  | 'data'
  | 'web'
  | 'electronics'
  | 'code'
  | 'logic'

type ResolvedVariant = Exclude<StepAnimationVariant, 'auto'>

// Animations tuned for the major content zones. Forward/backward help convey navigation direction.
const variantAnimationMap: Record<ResolvedVariant, { forward: string; backward: string; idle: string }> = {
  default: { forward: 'step-anim-fade', backward: 'step-anim-fade', idle: 'step-anim-fade' },
  systems: { forward: 'step-anim-slide-left', backward: 'step-anim-slide-right', idle: 'step-anim-fade' },
  data: { forward: 'step-anim-rise', backward: 'step-anim-fade', idle: 'step-anim-fade' },
  web: { forward: 'step-anim-scale', backward: 'step-anim-scale', idle: 'step-anim-scale' },
  electronics: { forward: 'step-anim-glow', backward: 'step-anim-glow', idle: 'step-anim-glow' },
  code: { forward: 'step-anim-slide-left', backward: 'step-anim-slide-right', idle: 'step-anim-scale' },
  logic: { forward: 'step-anim-rise', backward: 'step-anim-rise', idle: 'step-anim-scale' },
}

// Basic route matching so each knowledge area gets its own motion language.
const variantPathRules: Array<{ contains: string; variant: ResolvedVariant }> = [
  { contains: '/systemes-distribues', variant: 'systems' },
  { contains: '/systemes-exploitation', variant: 'systems' },
  { contains: '/bases-sql', variant: 'data' },
  { contains: '/data-science-ml', variant: 'data' },
  { contains: '/structures-donnees', variant: 'logic' },
  { contains: '/maths-discretes', variant: 'logic' },
  { contains: '/web-frontend', variant: 'web' },
  { contains: '/electronique-bases', variant: 'electronics' },
  { contains: '/prog-python', variant: 'code' },
]

const resolveVariantFromPath = (pathname: string | null | undefined): ResolvedVariant => {
  if (!pathname) return 'default'
  const match = variantPathRules.find(rule => pathname.includes(rule.contains))
  return match ? match.variant : 'default'
}

interface StepByStepAnimationProps {
  steps?: string[]
  children: ReactNode
  variant?: StepAnimationVariant
}

export function StepByStepAnimation({ steps, children, variant = 'auto' }: StepByStepAnimationProps) {
  const nodes = Children.toArray(children)
  const titles = steps && steps.length === nodes.length
    ? steps
    : nodes.map((n, i) => {
        if (isValidElement(n)) {
          const p = (n as any).props || {}
          return p['data-title'] || p.title || `Étape ${i + 1}`
        }
        return `Étape ${i + 1}`
      })

  const [currentStep, setCurrentStep] = useState(0)
  const [direction, setDirection] = useState(0) // -1 for prev, 1 for next
  const pathname = usePathname()
  const resolvedVariant: ResolvedVariant = variant === 'auto' ? resolveVariantFromPath(pathname) : variant
  const animations = variantAnimationMap[resolvedVariant] ?? variantAnimationMap.default
  const activeAnimationClass = direction === 1 ? animations.forward : direction === -1 ? animations.backward : animations.idle

  useEffect(() => {
    if (direction !== 0) {
      const timer = setTimeout(() => setDirection(0), 300)
      return () => clearTimeout(timer)
    }
  }, [direction])

  const goToPrev = () => {
    setDirection(-1)
    setCurrentStep(Math.max(0, currentStep - 1))
  }
  
  const goToNext = () => {
    setDirection(1)
    setCurrentStep(Math.min(nodes.length - 1, currentStep + 1))
  }

  return (
    <div className="space-y-4 p-4 bg-white dark:bg-slate-800 rounded-lg border border-slate-200 dark:border-slate-700 shadow-sm">
      <div className="min-h-[200px] flex items-center justify-center">
        <div key={currentStep} className={`w-full ${activeAnimationClass}`}>
          {nodes[currentStep]}
        </div>
      </div>
      
      <div className="space-y-3">
        <div className="flex gap-2 flex-wrap">
          {titles.map((step, index) => (
            <button
              key={index}
              className={`px-3 py-1 text-sm rounded-full transition-colors ${
                index === currentStep
                  ? 'bg-blue-500 text-white'
                  : 'bg-slate-100 dark:bg-slate-700 text-slate-800 dark:text-slate-200 hover:bg-slate-200 dark:hover:bg-slate-600'
              }`}
              onClick={() => {
                setDirection(index > currentStep ? 1 : -1)
                setCurrentStep(index)
              }}
            >
              {index + 1}. {step}
            </button>
          ))}
        </div>
        
        <div className="flex gap-3 items-center justify-center">
          <button 
            className="px-3 py-2 bg-slate-100 dark:bg-slate-700 hover:bg-slate-200 dark:hover:bg-slate-600 rounded-md transition-colors disabled:opacity-50 flex items-center gap-2"
            onClick={goToPrev}
            disabled={currentStep === 0}
          >
            ← Précédent
          </button>
          <span className="text-sm text-slate-600 dark:text-slate-400">
            Étape {currentStep + 1} / {nodes.length}
          </span>
          <button 
            className="px-3 py-2 bg-slate-100 dark:bg-slate-700 hover:bg-slate-200 dark:hover:bg-slate-600 rounded-md transition-colors disabled:opacity-50 flex items-center gap-2"
            onClick={goToNext}
            disabled={currentStep === nodes.length - 1}
          >
            Suivant →
          </button>
        </div>
      </div>
    </div>
  )
}
