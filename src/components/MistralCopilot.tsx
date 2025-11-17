"use client"
import { useEffect, useMemo, useRef, useState } from 'react'
import katex from 'katex'

type ChatMessage = { role: 'user' | 'assistant'; content: string }

const DEFAULT_SUGGESTIONS = [
  "Résume la section sur les graphes",
  "Donne-moi un exemple de boucle while en Python",
  "Comment expliquer la différence entre RAM et SSD ?",
]

const STORAGE_KEY = 'learncs-copilot-history'
const HISTORY_LIMIT = 12

export function MistralCopilot() {
  const [open, setOpen] = useState(false)
  const [messages, setMessages] = useState<ChatMessage[]>(() => {
    if (typeof window === 'undefined') return []
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY)
      if (!raw) return []
      const parsed = JSON.parse(raw)
      if (!Array.isArray(parsed)) return []
      return parsed.filter(isChatMessage)
    } catch {
      return []
    }
  })
  const [input, setInput] = useState('')
  const [pending, setPending] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const endRef = useRef<HTMLDivElement>(null)
  const hydratedRef = useRef(false)

  useEffect(() => {
    if (!open) return
    endRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages, open])

  useEffect(() => {
    if (!hydratedRef.current) {
      hydratedRef.current = true
      return
    }
    try {
      const trimmed = messages.slice(-HISTORY_LIMIT)
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(trimmed))
    } catch {
      /* ignore storage issues */
    }
  }, [messages])

  async function ask(question: string) {
    if (!question.trim()) return
    const nextMessages = [...messages, { role: 'user', content: question.trim() } as ChatMessage]
    setMessages(nextMessages)
    setInput('')
    setPending(true)
    setError(null)
    try {
      const res = await fetch('/api/copilot', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          question: question.trim(),
          history: nextMessages.slice(-6),
        }),
      })
      if (!res.ok) {
        const body = await res.json().catch(() => ({ error: 'Erreur inconnue' }))
        throw new Error(body?.error || 'Erreur serveur')
      }
      const data = await res.json()
      if (!data?.answer) throw new Error('Réponse vide')
      setMessages([...nextMessages, { role: 'assistant', content: data.answer }])
    } catch (err: any) {
      setError(err?.message || 'Impossible de contacter Mistral')
    } finally {
      setPending(false)
    }
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (pending) return
    ask(input)
  }

  function handleSuggestion(s: string) {
    ask(s)
  }

  return (
    <div className="fixed bottom-6 right-6 z-[60] print:hidden">
      {open && (
        <div className="mb-3 w-[340px] max-w-[calc(100vw-2rem)] rounded-2xl border border-slate-200 bg-white shadow-xl dark:border-slate-700 dark:bg-slate-900">
          <header className="flex items-center justify-between rounded-t-2xl bg-gradient-to-r from-blue-600 to-violet-600 px-4 py-3 text-sm font-medium text-white">
            <span>Assistant LearnCS</span>
            <button
              type="button"
              className="rounded-full bg-white/15 px-2 py-0.5 text-xs hover:bg-white/25"
              onClick={() => setOpen(false)}
            >
              Fermer
            </button>
          </header>
          <div className="max-h-[380px] space-y-4 overflow-y-auto px-4 py-4 text-sm">
            {messages.length === 0 && (
              <div className="space-y-2 text-slate-500 dark:text-slate-400">
                <p>Pose une question sur un cours ou demande un exemple concret. L’assistant s’appuie sur Mistral AI.</p>
                <div className="flex flex-wrap gap-2">
                  {DEFAULT_SUGGESTIONS.map(s => (
                    <button
                      key={s}
                      type="button"
                      className="rounded-full border border-slate-200 px-3 py-1 text-xs text-slate-600 hover:border-blue-300 hover:text-blue-600 dark:border-slate-700 dark:text-slate-300 dark:hover:border-blue-500"
                      onClick={() => handleSuggestion(s)}
                    >
                      {s}
                    </button>
                  ))}
                </div>
              </div>
            )}
            {messages.map((msg, idx) => (
              <div key={idx} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                <div
                  className={`max-w-[85%] rounded-2xl px-3 py-2 text-sm leading-relaxed space-y-2 ${
                    msg.role === 'user'
                      ? 'bg-blue-600 text-white'
                      : 'bg-slate-100 text-slate-900 dark:bg-slate-800 dark:text-slate-100'
                  }`}
                >
                  <MessageContent content={msg.content} />
                </div>
              </div>
            ))}
            {pending && (
              <div className="flex justify-start">
                <div className="rounded-2xl bg-slate-100 px-3 py-2 text-sm text-slate-500 dark:bg-slate-800 dark:text-slate-300">
                  Rédaction en cours…
                </div>
              </div>
            )}
            {error && (
              <div className="rounded-xl border border-red-200 bg-red-50 px-3 py-2 text-xs text-red-700 dark:border-red-800/60 dark:bg-red-900/20 dark:text-red-300">
                {error}
              </div>
            )}
            <div ref={endRef} />
          </div>
          <form onSubmit={handleSubmit} className="border-t border-slate-200 p-3 dark:border-slate-700">
            <label htmlFor="copilot-input" className="sr-only">Question</label>
            <textarea
              id="copilot-input"
              value={input}
              onChange={e => setInput(e.target.value)}
              rows={2}
              placeholder="Pose ta question…"
              className="h-20 w-full resize-none rounded-xl border border-slate-300 px-3 py-2 text-sm text-slate-900 shadow-sm focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/40 dark:border-slate-600 dark:bg-slate-900 dark:text-slate-100"
            />
            <div className="mt-2 flex items-center justify-between">
              <span className="text-[11px] text-slate-400">Mistral Large</span>
              <button
                type="submit"
                disabled={pending || !input.trim()}
                className="rounded-full bg-blue-600 px-4 py-1.5 text-sm font-medium text-white transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:bg-blue-400"
              >
                Envoyer
              </button>
            </div>
          </form>
        </div>
      )}
      <button
        type="button"
        onClick={() => setOpen(v => !v)}
        className="flex h-14 w-14 items-center justify-center rounded-full bg-gradient-to-r from-blue-600 to-violet-600 text-white shadow-lg transition hover:scale-105 focus:outline-none focus:ring-2 focus:ring-blue-500/50"
        aria-label={open ? 'Fermer l\'assistant' : 'Ouvrir l\'assistant'}
      >
        <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" className="h-6 w-6" fill="none" stroke="currentColor" strokeWidth={1.7}>
          <path strokeLinecap="round" strokeLinejoin="round" d="M12 4.5c-3.314 0-6 2.239-6 5 0 1.666.946 3.147 2.4 4.07-.058.567-.304 1.54-.996 2.907 0 0 1.61-.228 3.096-1.342.489.105.997.165 1.5.165 3.314 0 6-2.239 6-5s-2.686-5-6-5z" />
        </svg>
      </button>
    </div>
  )
}

function MessageContent({ content }: { content: string }) {
  const blocks = useMemo(() => tokenizeBlocks(content), [content])

  return (
    <div className="space-y-2">
      {blocks.map((block, idx) => {
        switch (block.type) {
          case 'heading': {
            const Tag = block.level === 1 ? 'h2' : block.level === 2 ? 'h3' : 'h4'
            return (
              <Tag key={idx} className="font-semibold">
                <InlineTokens tokens={block.tokens} />
              </Tag>
            )
          }
          case 'list':
            return (
              <ul key={idx} className="list-disc pl-4 space-y-1">
                {block.items.map((tokens, itemIdx) => (
                  <li key={itemIdx}>
                    <InlineTokens tokens={tokens} />
                  </li>
                ))}
              </ul>
            )
          case 'code':
            return (
              <pre key={idx} className="overflow-x-auto rounded-lg bg-slate-950/90 px-3 py-2 text-xs text-slate-100 dark:bg-slate-900">
                <code>{block.code}</code>
              </pre>
            )
          case 'quote':
            return (
              <blockquote key={idx} className="border-l-2 border-blue-400/60 pl-3 text-sm italic text-slate-700 dark:text-slate-200">
                <InlineTokens tokens={block.tokens} />
              </blockquote>
            )
          case 'math-display':
            return (
              <MathMarkup key={idx} formula={block.value} display />
            )
          case 'paragraph':
          default:
            return (
              <p key={idx} className="text-sm">
                <InlineTokens tokens={block.tokens} />
              </p>
            )
        }
      })}
    </div>
  )
}

type Token =
  | { type: 'text'; value: string }
  | { type: 'strong'; value: Token[] }
  | { type: 'em'; value: Token[] }
  | { type: 'code'; value: string }
  | { type: 'link'; label: Token[]; href: string }
  | { type: 'math-inline'; value: string }

type BlockItem =
  | { type: 'paragraph'; tokens: Token[] }
  | { type: 'heading'; level: number; tokens: Token[] }
  | { type: 'list'; items: Token[][] }
  | { type: 'code'; code: string }
  | { type: 'quote'; tokens: Token[] }
  | { type: 'math-display'; value: string }

function InlineTokens({ tokens }: { tokens: Token[] }) {
  return (
    <>
      {tokens.map((token, idx) => {
        switch (token.type) {
          case 'strong':
            return <strong key={idx}><InlineTokens tokens={token.value} /></strong>
          case 'em':
            return <em key={idx}><InlineTokens tokens={token.value} /></em>
          case 'code':
            return (
              <code key={idx} className="rounded bg-slate-200 px-1 py-0.5 text-xs text-slate-800 dark:bg-slate-700 dark:text-slate-100">
                {token.value}
              </code>
            )
          case 'link':
            return (
              <a key={idx} href={token.href} className="underline decoration-dotted underline-offset-4" target="_blank" rel="noreferrer">
                <InlineTokens tokens={token.label} />
              </a>
            )
          case 'math-inline':
            return <MathMarkup key={idx} formula={token.value} />
          case 'text':
          default:
            return <span key={idx}>{token.value}</span>
        }
      })}
    </>
  )
}

function MathMarkup({ formula, display }: { formula: string; display?: boolean }) {
  const html = useMemo(() => katex.renderToString(formula, { throwOnError: false, displayMode: !!display }), [formula, display])

  return display ? (
    <div className="overflow-x-auto">
      <div className="katex-display" dangerouslySetInnerHTML={{ __html: html }} />
    </div>
  ) : (
    <span className="katex" dangerouslySetInnerHTML={{ __html: html }} />
  )
}

function tokenizeBlocks(source: string): BlockItem[] {
  const blocks: BlockItem[] = []
  const lines = source.replace(/\r\n/g, '\n').split('\n')
  let i = 0
  let pendingParagraph: string[] = []
  let pendingList: Token[][] | null = null

  const flushParagraph = () => {
    if (pendingParagraph.length) {
      blocks.push({ type: 'paragraph', tokens: tokenizeInline(pendingParagraph.join(' ')) })
      pendingParagraph = []
    }
  }

  const flushList = () => {
    if (pendingList && pendingList.length) {
      blocks.push({ type: 'list', items: pendingList })
    }
    pendingList = null
  }

  while (i < lines.length) {
    const raw = lines[i]
    const line = raw.trim()

    if (!line) {
      flushParagraph()
      flushList()
      i += 1
      continue
    }

    if (line.startsWith('```')) {
      const codeLines: string[] = []
      i += 1
      while (i < lines.length && !lines[i].startsWith('```')) {
        codeLines.push(lines[i])
        i += 1
      }
      flushParagraph()
      flushList()
      blocks.push({ type: 'code', code: codeLines.join('\n') })
      if (i < lines.length && lines[i].startsWith('```')) i += 1
      continue
    }

    if (line.startsWith('$$')) {
      const inlineMatch = raw.trim()
      if (/^\$\$.*\$\$$/.test(inlineMatch) && inlineMatch.length > 4) {
        const inner = inlineMatch.slice(2, -2).trim()
        flushParagraph()
        flushList()
        blocks.push({ type: 'math-display', value: inner })
        i += 1
        continue
      }
      const mathLines: string[] = []
      let closed = false
      i += 1
      while (i < lines.length) {
        if (lines[i].trim().startsWith('$$')) { closed = true; i += 1; break }
        mathLines.push(lines[i])
        i += 1
      }
      flushParagraph()
      flushList()
      blocks.push({ type: 'math-display', value: mathLines.join('\n') })
      if (!closed) continue
      else continue
    }

    const headingMatch = line.match(/^(#{1,3})\s+(.*)$/)
    if (headingMatch) {
      flushParagraph()
      flushList()
      const level = headingMatch[1].length
      blocks.push({ type: 'heading', level, tokens: tokenizeInline(headingMatch[2]) })
      i += 1
      continue
    }

    if (line.startsWith('>')) {
      const quoteLines: string[] = [line.replace(/^>\s?/, '')]
      i += 1
      while (i < lines.length && lines[i].trim().startsWith('>')) {
        quoteLines.push(lines[i].trim().replace(/^>\s?/, ''))
        i += 1
      }
      flushParagraph()
      flushList()
      blocks.push({ type: 'quote', tokens: tokenizeInline(quoteLines.join(' ')) })
      continue
    }

    if (/^[*-]\s+/.test(line)) {
      flushParagraph()
      if (!pendingList) pendingList = []
      pendingList.push(tokenizeInline(line.replace(/^[*-]\s+/, '')))
      i += 1
      continue
    }

    pendingParagraph.push(line)
    i += 1
  }

  flushParagraph()
  flushList()

  return blocks
}

function tokenizeInline(text: string): Token[] {
  const tokens: Token[] = []
  let remaining = text

  const pushText = (value: string) => {
    if (!value) return
    tokens.push({ type: 'text', value })
  }

  const pattern = /(`[^`]+`|\*\*[^*]+\*\*|\*[^*]+\*|\$[^$]+\$|\[([^\]]+)\]\(([^\)]+)\))/

  while (remaining.length) {
    const match = remaining.match(pattern)
    if (!match) {
      pushText(remaining)
      break
    }

    const index = match.index ?? 0
    if (index > 0) pushText(remaining.slice(0, index))

    const token = match[0]

    if (token.startsWith('`')) {
      tokens.push({ type: 'code', value: token.slice(1, -1) })
    } else if (token.startsWith('**')) {
      tokens.push({ type: 'strong', value: tokenizeInline(token.slice(2, -2)) })
    } else if (token.startsWith('*')) {
      tokens.push({ type: 'em', value: tokenizeInline(token.slice(1, -1)) })
    } else if (token.startsWith('$')) {
      tokens.push({ type: 'math-inline', value: token.slice(1, -1) })
    } else if (token.startsWith('[')) {
      const label = tokenizeInline(match[2] || '')
      const href = match[3] || '#'
      tokens.push({ type: 'link', label, href })
    }

    remaining = remaining.slice(index + token.length)
  }

  return mergeTextTokens(tokens)
}

function mergeTextTokens(tokens: Token[]): Token[] {
  const merged: Token[] = []
  tokens.forEach(token => {
    if (token.type === 'text') {
      const prev = merged[merged.length - 1]
      if (prev && prev.type === 'text') {
        prev.value += token.value
      } else {
        merged.push({ ...token })
      }
    } else {
      merged.push(token)
    }
  })
  return merged
}

function isChatMessage(value: any): value is ChatMessage {
  return (
    value &&
    (value.role === 'user' || value.role === 'assistant') &&
    typeof value.content === 'string'
  )
}
