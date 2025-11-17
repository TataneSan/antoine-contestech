import type { MDXComponents } from 'mdx/types'
import { CopyButton } from '@/components/CopyButton'
import { CopyAnchorLink } from '@/components/CopyAnchorLink'
import { Details } from '@/components/Details'
import React, { cloneElement, isValidElement } from 'react'
import { CodeBlock } from '@/components/CodeBlock'
import { Pre as SharedPre } from '@/components/mdx/Pre'
import { Callout } from '@/components/Callout'
import { Quiz } from '@/components/Quiz'
// Common interactive components used across MDX
import { EditorPlayground } from '@/components/EditorPlayground'
import { StepByStepAnimation } from '@/components/StepByStepAnimation'
import { FadeIn } from '@/components/FadeIn'
import { WasmPlayground } from '@/components/WasmPlayground'
import { AESVisualizer } from '@/components/AESVisualizer'
import { DijkstraVisualizer } from '@/components/DijkstraVisualizer'
import { QuickSortVisualizer } from '@/components/QuickSortVisualizer'
import { GraphTraversalVisualizer } from '@/components/GraphTraversalVisualizer'
import { AStarVisualizer } from '@/components/AStarVisualizer'
import { HuffmanVisualizer } from '@/components/HuffmanVisualizer'
import { StackAnimation } from '@/components/StackAnimation'
import { VariableScopeExplorer } from '@/components/VariableScopeExplorer'
import { HTTPCacheSimulator } from '@/components/HTTPCacheSimulator'
import { HttpLifecycleVisualizer } from '@/components/HttpLifecycleVisualizer'
import { HttpHeadersExplorer } from '@/components/HttpHeadersExplorer'
import { RateLimiterVisualizer } from '@/components/RateLimiterVisualizer'
import { GracefulShutdownSimulator } from '@/components/GracefulShutdownSimulator'
import { RetryBackoffVisualizer } from '@/components/RetryBackoffVisualizer'
import { RetryVisualizer } from '@/components/RetryVisualizer'
import { CORSExplorer } from '@/components/CORSExplorer'
import { SequenceDiagram } from '@/components/SequenceDiagram'
import { RaftStepper } from '@/components/RaftStepper'
import { MotionFadeIn } from '@/components/animations/MotionFadeIn'
import { CountUp } from '@/components/animations/CountUp'
import { GradientOrbs } from '@/components/animations/GradientOrbs'
import { GossipVisualizer } from '@/components/GossipVisualizer'
import { TiltCard } from '@/components/animations/TiltCard'
import { Marquee } from '@/components/animations/Marquee'
import { Reveal } from '@/components/animations/Reveal'
import { PulseGlow } from '@/components/animations/PulseGlow'
import { CompactFlow } from '@/components/CompactFlow'
import { StepRail } from '@/components/StepRail'
import { UTF8EncoderVisualizer } from '@/components/UTF8EncoderVisualizer'
import { BinaryAdderVisualizer } from '@/components/BinaryAdderVisualizer'
import { MemoryHierarchyVisualizer } from '@/components/MemoryHierarchyVisualizer'
import { MLFQScheduler } from '@/components/MLFQScheduler'
import { HTTP2Streams } from '@/components/HTTP2Streams'
import { CDNCacheStepper } from '@/components/CDNCacheStepper'
import { QuorumSimulator } from '@/components/QuorumSimulator'
import { CRDTCounter } from '@/components/CRDTCounter'
import { SQLExplainInteractive } from '@/components/SQLExplainInteractive'
import { WALVisualizer } from '@/components/WALVisualizer'
import { ConsistentHashRing } from '@/components/ConsistentHashRing'
import { CAPTriangle } from '@/components/CAPTriangle'
import { BloomFilter } from '@/components/BloomFilter'
import { SetRelationExplorer } from '@/components/SetRelationExplorer'
import { GraphTraversalPlayground } from '@/components/GraphTraversalPlayground'
import { CacheHierarchyExplorer } from '@/components/CacheHierarchyExplorer'
import { ModularArithmeticExplorer } from '@/components/ModularArithmeticExplorer'

function slugify(text: string) {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9\s-]/g, '')
    .trim()
    .replace(/\s+/g, '-')
}

function H({ as:Tag='h2', children, className='' }:any) {
  // Robustly extract plain text from possible React nodes for stable ids
  const text = extractText(children)
  const id = slugify(text)
  return (
    <Tag id={id} className={className + ' group scroll-mt-24'}>
      <a
        href={`#${id}`}
        aria-label={`Ancre vers ${text}`}
        className="no-underline align-middle focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 rounded"
      >
        <span className="mr-2 opacity-40 group-hover:opacity-100 transition">#</span>
        {children}
      </a>
      <span className="opacity-0 group-hover:opacity-100 transition inline-block align-middle">
        <CopyAnchorLink id={id} />
      </span>
    </Tag>
  )
}

function parseMeta(meta?: string): { title?: string } {
  if (!meta) return {}
  const out: { title?: string } = {}
  // Try title="..." or title='...'
  const m = meta.match(/(?:^|\s)title=("([^"]+)"|'([^']+)'|([^\s]+))/)
  if (m) out.title = m[2] || m[3] || m[4]
  // Fallback: if meta looks like a single word without key, use it as title
  if (!out.title) {
    const trimmed = meta.trim()
    if (trimmed && !trimmed.includes('=')) out.title = trimmed
  }
  return out
}

function extractText(node: any): string {
  if (!node) return ''
  if (typeof node === 'string') return node
  if (Array.isArray(node)) return node.map(extractText).join('')
  if (isValidElement(node)) return extractText((node as any).props?.children)
  return ''
}

// Reuse shared Pre that preserves rehype-pretty-code output
const Pre = SharedPre as any

// Customize MDX elements in RSC without React context
export function useMDXComponents(components: MDXComponents): MDXComponents {
  return {
    p: (p: any) => {
      const text = extractText(p.children).trim()
      if (text.startsWith('À quoi ça sert')) {
        return (
          <div className="my-3 rounded-md border border-emerald-300/60 bg-emerald-50 p-3 dark:border-emerald-800/60 dark:bg-emerald-900/20">
            <div className="text-emerald-700 dark:text-emerald-300 font-semibold mb-1">À quoi ça sert ?</div>
            <p className="m-0">{p.children}</p>
          </div>
        )
      }
      return <p {...p} />
    },
    h1: (p: any) => <H as="h1" className="text-2xl font-semibold mt-6" {...p} />,
    h2: (p: any) => <H as="h2" className="text-xl font-medium mt-4" {...p} />,
    h3: (p: any) => <H as="h3" className="text-lg font-medium mt-3" {...p} />,
    pre: (p: any) => <Pre {...p} />,
    code: (p: any) => <code className="bg-[rgba(var(--code-inline-bg),0.5)] text-[rgb(var(--fg))] px-1 rounded" {...p} />,
    blockquote: (p:any) => <blockquote className="border-l-4 border-gray-300 pl-3 italic text-gray-700 dark:border-gray-600 dark:text-gray-300" {...p} />,
    ul: (p:any) => <ul className="list-disc list-inside space-y-1" {...p} />,
    ol: (p:any) => <ol className="list-decimal list-inside space-y-1" {...p} />,
    Details,
    Callout,
    Quiz,
    EditorPlayground,
    StepByStepAnimation,
    StepRail,
    FadeIn,
    WasmPlayground,
    AESVisualizer,
    DijkstraVisualizer,
    QuickSortVisualizer,
    GraphTraversalVisualizer,
    AStarVisualizer,
    HuffmanVisualizer,
    StackAnimation,
    VariableScopeExplorer,
    HTTPCacheSimulator,
    HttpLifecycleVisualizer,
    HttpHeadersExplorer,
    RateLimiterVisualizer,
    GracefulShutdownSimulator,
    RetryBackoffVisualizer,
    RetryVisualizer,
    CORSExplorer,
    SequenceDiagram,
    RaftStepper,
    MotionFadeIn,
    CountUp,
    GradientOrbs,
    GossipVisualizer,
    TiltCard,
    Marquee,
    Reveal,
    PulseGlow,
    CompactFlow,
    UTF8EncoderVisualizer,
    BinaryAdderVisualizer,
    MemoryHierarchyVisualizer,
    MLFQScheduler,
    ConsistentHashRing,
    CAPTriangle,
    HTTP2Streams,
    CDNCacheStepper,
    QuorumSimulator,
    CRDTCounter,
    SQLExplainInteractive,
    WALVisualizer,
    BloomFilter,
    SetRelationExplorer,
    GraphTraversalPlayground,
    CacheHierarchyExplorer,
    ModularArithmeticExplorer,
    ...components,
  }
}
