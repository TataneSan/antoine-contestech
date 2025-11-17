"use client"
import { cloneElement, isValidElement } from 'react'
import type { ReactElement } from 'react'
import { CopyButton } from '@/components/CopyButton'
import { CodeBlock } from '@/components/CodeBlock'

function slugify(text: string) {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9\s-]/g, '')
    .trim()
    .replace(/\s+/g, '-')
}

function parseMeta(meta?: string): { title?: string } {
  if (!meta) return {}
  const out: { title?: string } = {}
  const m = meta.match(/(?:^|\s)title=("([^"]+)"|'([^']+)'|([^\s]+))/)
  if (m) out.title = m[2] || m[3] || m[4]
  const trimmed = meta.trim()
  if (!out.title && trimmed && !trimmed.includes('=')) out.title = trimmed
  return out
}

function extractText(node: any): string {
  if (!node) return ''
  if (typeof node === 'string') return node
  if (Array.isArray(node)) return node.map(extractText).join('')
  if (isValidElement(node)) return extractText((node as any).props?.children)
  return ''
}

export function Pre(props: any) {
  const { children, className: preClassName, ...restPreProps } = props
  const codeEl: any = Array.isArray(children) ? children[0] : children
  const lang = (codeEl?.props?.className || '').replace('language-', '')
  const rawContent = extractText(codeEl?.props?.children)
  const meta = (codeEl?.props?.metastring || codeEl?.props?.meta || codeEl?.props?.['data-meta'] || '') as string
  const { title } = parseMeta(meta)
  // Toujours rendre via CodeBlock pour garantir la coloration côté client
  return <CodeBlock code={rawContent} lang={lang} title={title} />
}
