"use client"
import { useMemo, useState, useEffect } from 'react'
import { CopyButton } from '@/components/CopyButton'

type CodeBlockProps = {
  code: string
  lang?: string
  title?: string
  /** Show at most this many lines before collapsing */
  collapseAfter?: number
}

export function CodeBlock({ code, lang, title, collapseAfter = 14 }: CodeBlockProps) {
  const normalized = useMemo(() => (code ?? '').replace(/\n$/, ''), [code])
  const [htmlLines, setHtmlLines] = useState<string[] | null>(null)
  const lines = useMemo(() => normalized.split('\n'), [normalized])

  // Try to highlight via highlight.js if present on window
  // Falls back to plain text lines otherwise
  useEffect(() => {
    let disposed = false
    const w: any = typeof window !== 'undefined' ? (window as any) : null
    function doHighlight() {
      if (!w || !w.hljs) return false
      try {
        let res: any
        if (lang && typeof w.hljs.getLanguage === 'function' && w.hljs.getLanguage(lang)) {
          res = w.hljs.highlight(normalized, { language: lang })
        } else if (typeof w.hljs.highlightAuto === 'function') {
          res = w.hljs.highlightAuto(normalized)
        }
        if (res && typeof res.value === 'string') {
          const html = res.value.replace(/\n$/, '')
          if (!disposed) setHtmlLines(html.split('\n'))
          return true
        }
      } catch {}
      return false
    }
    if (!doHighlight()) {
      let tries = 0
      const t = setInterval(() => {
        if (doHighlight() || ++tries > 200) clearInterval(t)
      }, 50)
      return () => { disposed = true; clearInterval(t) }
    }
    return () => { disposed = true }
  }, [normalized, lang])

  const shouldCollapse = lines.length > collapseAfter
  const [expanded, setExpanded] = useState(!shouldCollapse)
  const [wrap, setWrap] = useState(false)

  const visibleLines = expanded ? lines : lines.slice(0, collapseAfter)

  return (
    <div className="relative rounded-md border bg-[rgba(var(--code-bg),0.85)] text-[rgb(var(--fg))] border-[rgb(var(--border))]">
      <div className="flex items-center justify-between px-3 py-1 text-xs text-[rgb(var(--muted))] border-b border-[rgb(var(--border))] bg-[rgba(var(--accent),0.25)]">
        <div className="flex items-center gap-2">
          <span className="uppercase tracking-wide">{title || lang || 'code'}</span>
          {lang && (
            <span className="rounded bg-[rgba(var(--accent),0.5)] px-1.5 py-0.5 text-[10px]">{lang}</span>
          )}
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setWrap((w) => !w)}
            className="px-1.5 py-0.5 rounded bg-gray-200 hover:bg-gray-300 dark:bg-gray-800 dark:hover:bg-gray-700"
            aria-pressed={wrap}
            aria-label={wrap ? 'Désactiver le retour à la ligne' : 'Activer le retour à la ligne'}
            title={wrap ? 'Désactiver le retour à la ligne' : 'Activer le retour à la ligne'}
          >
            {wrap ? 'No-wrap' : 'Wrap'}
          </button>
          <CopyButton text={code} />
        </div>
      </div>

      <div className="relative">
        <pre className="overflow-x-auto p-3 bg-transparent text-inherit">
          <code className="block" data-codeblock>
            {htmlLines
              ? visibleLines.map((_, i) => (
                  <span key={i} className="block">
                    <span className="inline-block select-none align-top text-[10px] tabular-nums text-[rgb(var(--muted))] pr-3 mr-3 border-r border-[rgb(var(--border))] min-w-[2ch] text-right">
                      {i + 1}
                    </span>
                    <span
                      className={wrap ? 'whitespace-pre-wrap break-words' : 'whitespace-pre'}
                      dangerouslySetInnerHTML={{ __html: htmlLines[i] || ' ' }}
                    />
                  </span>
                ))
              : visibleLines.map((line, i) => (
                  <span key={i} className="block">
                    <span className="inline-block select-none align-top text-[10px] tabular-nums text-[rgb(var(--muted))] pr-3 mr-3 border-r border-[rgb(var(--border))] min-w-[2ch] text-right">
                      {i + 1}
                    </span>
                    <span className={wrap ? 'whitespace-pre-wrap break-words' : 'whitespace-pre'}>
                      {line === '' ? ' ' : line}
                    </span>
                  </span>
                ))}
          </code>
        </pre>

        {!expanded && shouldCollapse && (
          <div className="absolute bottom-0 left-0 right-0 h-12 pointer-events-none bg-gradient-to-t from-[rgba(var(--code-bg),0.95)] via-[rgba(var(--code-bg),0.6)] to-transparent" />
        )}
      </div>

      {shouldCollapse && (
        <div className="flex justify-center px-3 pb-2 -mt-2">
          <button
            type="button"
            onClick={() => setExpanded((v) => !v)}
            className="text-xs text-[rgb(var(--link))] hover:underline"
            aria-expanded={expanded}
          >
            {expanded ? 'Afficher moins' : `Afficher plus (${lines.length - collapseAfter} lignes)`}
          </button>
        </div>
      )}
    </div>
  )
}
