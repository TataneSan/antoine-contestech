"use client"

import { useCallback, useEffect, useMemo, useRef, useState, useId } from "react"
import { motion } from "framer-motion"

type MessageType = "call" | "async" | "return" | "note" | "spacer"

type Message = {
  // Back-compat: if type omitted, treat as "call"
  type?: MessageType
  from: string
  to?: string // optional for "note" or "spacer"
  label: string
  color?: "blue" | "emerald" | "violet" | "slate"
  // Styling hint (overrides type-based dashing)
  style?: "solid" | "dashed"
  // For notes
  noteSide?: "left" | "right"
}

type Fragment = {
  type: "alt" | "opt" | "loop" | "par" | "region"
  title: string
  fromRow: number // inclusive
  toRow: number // inclusive
  lanes?: string[] // if omitted, spans all lanes
}

type Props = {
  lanes: string[]
  messages: Message[]
  // New concept features (all optional, backward compatible)
  fragments?: Fragment[]
  progressive?: boolean // shows messages up to active index
  showControls?: boolean // render play/pause and step controls
  showLegend?: boolean // small legend chip
  autoPlayMs?: number // auto-advance in progressive mode
  rowGap?: number // vertical spacing between rows
}

const colorLine: Record<NonNullable<Message["color"]>, string> = {
  blue: "text-blue-400",
  emerald: "text-emerald-400",
  violet: "text-violet-400",
  slate: "text-slate-400",
}

const FRAGMENT_BORDER: Record<Fragment["type"], string> = {
  alt: "border-amber-400/70 dark:border-amber-300/50",
  opt: "border-emerald-400/70 dark:border-emerald-300/50",
  loop: "border-violet-400/70 dark:border-violet-300/50",
  par: "border-cyan-400/70 dark:border-cyan-300/50",
  region: "border-slate-400/70 dark:border-slate-300/50",
}

const FRAGMENT_LABEL_BG: Record<Fragment["type"], string> = {
  alt: "bg-amber-50/80 dark:bg-amber-900/30 text-amber-800 dark:text-amber-100",
  opt: "bg-emerald-50/80 dark:bg-emerald-900/30 text-emerald-800 dark:text-emerald-100",
  loop: "bg-violet-50/80 dark:bg-violet-900/30 text-violet-800 dark:text-violet-100",
  par: "bg-cyan-50/80 dark:bg-cyan-900/30 text-cyan-800 dark:text-cyan-100",
  region: "bg-slate-50/80 dark:bg-slate-900/30 text-slate-800 dark:text-slate-100",
}

// Nouveau diagramme de séquence avancé:
// - Un seul SVG global (lifelines droites)
// - Flèches horizontales par rangée (self-loop compacte)
// - Barres d'activation (courtes par défaut sur le destinataire)
// - Fragments (alt/opt/loop/par/region) avec titre
// - Notes (annotations) sur un lifeline (gauche/droite)
// - Mode "progressif" avec contrôles optionnels
// - API rétro-compatible (lanes + messages)
export function SequenceDiagram({
  lanes,
  messages,
  fragments = [],
  progressive = false,
  showControls = false,
  showLegend = false,
  autoPlayMs = 2400,
  rowGap = 56,
}: Props) {
  const laneIndex = useMemo(() => Object.fromEntries(lanes.map((l, i) => [l, i])), [lanes])
  const [active, setActive] = useState(0)
  const [playing, setPlaying] = useState<boolean>(progressive && autoPlayMs > 0)
  const containerRef = useRef<HTMLDivElement>(null)
  const markerId = useId().replace(/:/g, "")
  const cols = Math.max(1, lanes.length)

  // Auto-advance when visible (progressive mode)
  useEffect(() => {
    if (!progressive) return
    const el = containerRef.current
    if (!el || autoPlayMs <= 0 || messages.length === 0) return
    let t: any
    let visible = false
    const io = new IntersectionObserver(([e]) => {
      visible = e.isIntersecting
      if (visible && playing) {
        t = setInterval(() => {
          setActive((a) => (a + 1 < messages.length ? a + 1 : a))
        }, autoPlayMs)
      } else {
        if (t) clearInterval(t)
      }
    }, { threshold: 0.3 })
    io.observe(el)
    return () => {
      io.disconnect()
      if (t) clearInterval(t)
    }
  }, [progressive, autoPlayMs, messages.length, playing])

  // Ensure active bound
  useEffect(() => {
    if (!progressive) return
    if (active >= messages.length) setActive(messages.length - 1)
  }, [progressive, messages.length, active])

  // Dimensions
  const vbW = 1000
  const colW = vbW / cols
  const headerH = 36
  const lifelinesTop = headerH + 10
  const gap = Math.max(44, rowGap)
  const shownCount = progressive ? Math.min(messages.length, active + 1) : messages.length
  const totalH = lifelinesTop + Math.max(shownCount, 1) * gap + 22

  const xFor = (i: number) => (i + 0.5) * colW
  const yForRow = useCallback(
    (row: number) => lifelinesTop + row * gap + gap / 2,
    [lifelinesTop, gap]
  )

  const visibleMessages = useMemo(() => {
    return progressive ? messages.slice(0, shownCount) : messages
  }, [messages, progressive, shownCount])

  // Basic activation bars: short bar on the callee lane for "call"/"async" messages
  const activationBars = useMemo(() => {
    const bars: { lane: number; y: number; h: number }[] = []
    visibleMessages.forEach((m, idx) => {
      const t = (m.type ?? "call") as MessageType
      if ((t === "call" || t === "async") && m.to != null) {
        const lane = laneIndex[m.to]
        if (lane !== undefined) {
          const y = yForRow(idx) - gap * 0.28
          const h = gap * 0.56
          bars.push({ lane, y, h })
        }
      }
    })
    return bars
  }, [visibleMessages, laneIndex, gap, yForRow])

  // Controls (keyboard)
  useEffect(() => {
    if (!progressive) return
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "ArrowRight") {
        setActive((a) => Math.min(messages.length - 1, a + 1))
      } else if (e.key === "ArrowLeft") {
        setActive((a) => Math.max(0, a - 1))
      } else if (e.key === " ") {
        e.preventDefault()
        setPlaying((p) => !p)
      }
    }
    window.addEventListener("keydown", onKey)
    return () => window.removeEventListener("keydown", onKey)
  }, [progressive, messages.length])

  // UI helpers
  const dashedFor = (m: Message) => {
    if (m.style === "dashed") return true
    const t = m.type ?? "call"
    if (t === "async" || t === "return") return true
    // heuristic via label
    return /\basync\b|\bretour|return/i.test(m.label)
  }

  const colorFor = (m: Message) => m.color || "slate"

  return (
    <div
      ref={containerRef}
      className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-white/80 dark:bg-slate-900/60 backdrop-blur p-4"
    >
      {/* Header row */}
      <div className="grid" style={{ gridTemplateColumns: `repeat(${cols}, minmax(0, 1fr))` }}>
        {lanes.map((l) => (
          <div key={l} className="text-center pb-2">
            <span className="text-xs font-medium text-slate-700 dark:text-slate-200">{l}</span>
          </div>
        ))}
      </div>

      {/* Optional legend */}
      {showLegend && (
        <div className="mb-2 flex flex-wrap gap-2 text-[11px] text-slate-600 dark:text-slate-300">
          <span className="inline-flex items-center gap-2 rounded bg-slate-100/70 dark:bg-slate-800/40 px-2 py-0.5">
            <span className="inline-block h-0.5 w-4 bg-slate-500" /> appel
          </span>
          <span className="inline-flex items-center gap-2 rounded bg-slate-100/70 dark:bg-slate-800/40 px-2 py-0.5">
            <span className="inline-block h-0.5 w-4 border-t border-dashed border-slate-500" /> async/retour
          </span>
          <span className="inline-flex items-center gap-2 rounded bg-slate-100/70 dark:bg-slate-800/40 px-2 py-0.5">
            <span className="inline-block h-2 w-3 bg-slate-400/70" /> activation
          </span>
          <span className="inline-flex items-center gap-2 rounded bg-slate-100/70 dark:bg-slate-800/40 px-2 py-0.5">
            <span className="inline-block h-3 w-3 border border-amber-400" /> fragments
          </span>
        </div>
      )}

      {/* Diagram SVG */}
      <div className="relative">
        {/* Controls */}
        {progressive && showControls && (
          <div className="absolute right-2 -top-8 z-10 flex items-center gap-2">
            <button
              type="button"
              onClick={() => setActive((a) => Math.max(0, a - 1))}
              className="rounded border border-slate-300 dark:border-slate-600 bg-white/70 dark:bg-slate-800/60 px-2 py-0.5 text-xs text-slate-700 dark:text-slate-200 hover:bg-white"
              aria-label="Étape précédente"
            >
              ◀
            </button>
            <button
              type="button"
              onClick={() => setPlaying((p) => !p)}
              className="rounded border border-slate-300 dark:border-slate-600 bg-white/70 dark:bg-slate-800/60 px-2 py-0.5 text-xs text-slate-700 dark:text-slate-200 hover:bg-white"
              aria-label={playing ? "Pause" : "Lecture"}
            >
              {playing ? "⏸" : "▶"}
            </button>
            <button
              type="button"
              onClick={() => setActive((a) => Math.min(messages.length - 1, a + 1))}
              className="rounded border border-slate-300 dark:border-slate-600 bg-white/70 dark:bg-slate-800/60 px-2 py-0.5 text-xs text-slate-700 dark:text-slate-200 hover:bg-white"
              aria-label="Étape suivante"
            >
              ▶
            </button>
          </div>
        )}

        <svg viewBox={`0 0 ${vbW} ${totalH}`} preserveAspectRatio="none" className="w-full h-auto block">
          <defs>
            <marker id={`sd-arrow-${markerId}`} markerWidth="9" markerHeight="9" refX="7.5" refY="4.5" orient="auto">
              <path d="M0,0 L9,4.5 L0,9 Z" fill="currentColor" />
            </marker>
            <filter id={`sd-glow-${markerId}`} x="-50%" y="-50%" width="200%" height="200%">
              <feDropShadow dx="0" dy="0" stdDeviation="2" floodColor="#94a3b8" floodOpacity="0.35" />
            </filter>
          </defs>

          {/* Lifelines */}
          {lanes.map((_, i) => {
            const x = xFor(i)
            return (
              <motion.line
                key={i}
                x1={x}
                x2={x}
                y1={lifelinesTop}
                y2={totalH - 8}
                stroke="currentColor"
                className="text-slate-300 dark:text-slate-600"
                strokeWidth={1.5}
                strokeDasharray="4 6"
                initial={{ opacity: 0, y2: lifelinesTop + 12 }}
                animate={{ opacity: 1, y2: totalH - 8 }}
                transition={{ duration: 0.5, ease: "easeOut", delay: 0.05 * i }}
              />
            )
          })}

          {/* Activation bars */}
          {activationBars.map((b, i) => {
            const x = xFor(b.lane) - 4
            return (
              <rect
                key={`act-${i}`}
                x={x}
                y={b.y}
                width={8}
                height={b.h}
                rx={2}
                ry={2}
                className="fill-slate-400/60 dark:fill-slate-500/60"
              />
            )
          })}

          {/* Fragments */}
          {fragments.map((f, i) => {
            const startLane = f.lanes && f.lanes.length > 0 ? Math.min(...f.lanes.map((l) => laneIndex[l] ?? 0)) : 0
            const endLane =
              f.lanes && f.lanes.length > 0
                ? Math.max(...f.lanes.map((l) => laneIndex[l] ?? cols - 1))
                : cols - 1
            const left = xFor(startLane) - colW / 2 + 6
            const right = xFor(endLane) + colW / 2 - 6
            const width = Math.max(16, right - left)
            const top = yForRow(f.fromRow) - gap / 2 + 6
            const bottom = yForRow(f.toRow) + gap / 2 - 6
            const height = Math.max(16, bottom - top)
            return (
              <g key={`frag-${i}`}>
                <rect
                  x={left}
                  y={top}
                  width={width}
                  height={height}
                  fill="none"
                  className={`stroke-1 ${FRAGMENT_BORDER[f.type]}`}
                  stroke="currentColor"
                  rx={6}
                  ry={6}
                />
                {/* Label pill */}
                <foreignObject x={left + 8} y={top + 8} width={Math.min(220, width - 16)} height={24}>
                  <div
                    className={`inline-block rounded px-2 py-0.5 text-[11px] ${FRAGMENT_LABEL_BG[f.type]}`}
                    style={{ lineHeight: "16px", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}
                  >
                    {f.type.toUpperCase()}: {f.title}
                  </div>
                </foreignObject>
              </g>
            )
          })}

          {/* Messages & Notes */}
          {visibleMessages.map((m, idx) => {
            const t = (m.type ?? "call") as MessageType
            const isNote = t === "note"
            const isSpacer = t === "spacer"
            const y = yForRow(idx)

            if (isSpacer) {
              return <g key={idx} />
            }

            if (isNote) {
              const lane = laneIndex[m.from]
              if (lane === undefined) return null
              const x = xFor(lane)
              const side = m.noteSide ?? "right"
              const dx = Math.min(110, colW * 0.45)
              const noteW = Math.max(120, Math.min(260, colW * 0.9))
              const noteH = 32
              const noteX = side === "right" ? x + dx - noteW / 2 : x - dx - noteW / 2
              const noteY = y - noteH / 2
              return (
                <g key={idx}>
                  <rect
                    x={noteX}
                    y={noteY}
                    width={noteW}
                    height={noteH}
                    rx={6}
                    ry={6}
                    className="fill-yellow-50/90 dark:fill-yellow-900/30 stroke-yellow-400/70 dark:stroke-yellow-300/60"
                    stroke="currentColor"
                    strokeWidth={1}
                  />
                  <foreignObject x={noteX + 6} y={noteY + 4} width={noteW - 12} height={noteH - 8}>
                    <div
                      className="text-[11px] text-yellow-800 dark:text-yellow-100"
                      style={{ lineHeight: "16px", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}
                    >
                      {m.label}
                    </div>
                  </foreignObject>
                </g>
              )
            }

            // Standard message arrow
            const from = laneIndex[m.from]
            const to = m.to != null ? laneIndex[m.to] : undefined
            if (from === undefined || to === undefined) return null

            const x1 = xFor(from)
            const x2 = xFor(to)
            const color = colorFor(m)
            const dashed = dashedFor(m)
            const isSelf = from === to
            const isActive = progressive ? idx === active : false

            let d: string
            if (isSelf) {
              // self-loop short bump on the right
              const dx = Math.min(48, colW * 0.35)
              const h = 26
              d = `M ${x1} ${y} h ${dx} v ${h} h ${-dx}`
            } else {
              d = `M ${x1} ${y} L ${x2} ${y}`
            }

            // Label centered
            const midX = isSelf ? x1 + Math.min(48, colW * 0.35) / 2 : (x1 + x2) / 2
            const labelW = Math.min(280, Math.abs(x2 - x1) - 12 || 220)
            const labelX = Math.max(8, Math.min(vbW - labelW - 8, midX - labelW / 2))
            const labelY = y - 24

            return (
              <g key={idx}>
                <motion.path
                  initial={{ pathLength: 0, opacity: 0.75 }}
                  animate={{ pathLength: 1, opacity: 1 }}
                  transition={{ duration: 0.75, ease: "easeOut" }}
                  d={d}
                  stroke="currentColor"
                  strokeWidth={isActive ? 2.8 : 2}
                  fill="none"
                  markerEnd={`url(#sd-arrow-${markerId})`}
                  className={colorLine[color]}
                  strokeDasharray={dashed ? "6 6" : undefined}
                  style={isActive ? { filter: `url(#sd-glow-${markerId})` } : undefined}
                />

                {/* Label */}
                <foreignObject x={labelX} y={labelY - 2} width={labelW} height={28}>
                  <motion.div
                    initial={{ opacity: 0, y: 6 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.3, ease: "easeOut" }}
                    className="pointer-events-none select-none text-center text-[11px] px-2 py-0.5 rounded bg-slate-50/90 dark:bg-slate-800/80 text-slate-700 dark:text-slate-200 shadow-sm"
                    style={{ lineHeight: "16px", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}
                  >
                    {idx + 1}. {m.label}
                  </motion.div>
                </foreignObject>
              </g>
            )
          })}
        </svg>
      </div>
    </div>
  )
}
