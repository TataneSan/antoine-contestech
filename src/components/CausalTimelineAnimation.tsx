"use client"
import { useMemo, useState } from 'react'

type ProcessLane = {
  id: string
  label: string
}

type TimelineEvent = {
  id: string
  processId: string
  at: number // 0 (haut) → 1 (bas)
  label: string
  type?: 'send' | 'receive' | 'internal'
}

type TimelineMessage = {
  id: string
  from: string // event id
  to: string // event id
  label?: string
}

type TimelineStep = {
  title: string
  description: string
  focusEvents?: string[]
  focusMessages?: string[]
}

type Props = {
  processes: ProcessLane[]
  events: TimelineEvent[]
  messages: TimelineMessage[]
  steps: TimelineStep[]
}

type PositionedEvent = TimelineEvent & {
  x: number
  y: number
}

type PositionedMessage = TimelineMessage & {
  fromPos: PositionedEvent
  toPos: PositionedEvent
}

const clamp01 = (value: number) => Math.min(1, Math.max(0, value))

export function CausalTimelineAnimation({ processes, events, messages, steps }: Props) {
  const [currentStep, setCurrentStep] = useState(0)

  const lanes = useMemo(() => {
    const total = processes.length + 1
    return processes.map((process, index) => ({
      ...process,
      x: ((index + 1) / total) * 100,
    }))
  }, [processes])

  const positionedEvents = useMemo(() => {
    const laneIndex = new Map(processes.map((lane, idx) => [lane.id, idx]))
    return events.map((event) => {
      const idx = laneIndex.get(event.processId) ?? 0
      const x = ((idx + 1) / (processes.length + 1)) * 100
      const y = 10 + clamp01(event.at) * 70
      return { ...event, x, y }
    })
  }, [events, processes])

  const eventById = useMemo(() => {
    const entries = positionedEvents.map((event) => [event.id, event] as const)
    return new Map(entries)
  }, [positionedEvents])

  const positionedMessages = useMemo(() => {
    return messages
      .map((message) => {
        const fromPos = eventById.get(message.from)
        const toPos = eventById.get(message.to)
        if (!fromPos || !toPos) return null
        return { ...message, fromPos, toPos }
      })
      .filter((v): v is PositionedMessage => v !== null)
  }, [messages, eventById])

  const step = steps[currentStep]
  const focusEvents = new Set(step?.focusEvents ?? [])
  const focusMessages = new Set(step?.focusMessages ?? [])

  const goPrev = () => setCurrentStep((value) => Math.max(0, value - 1))
  const goNext = () => setCurrentStep((value) => Math.min(steps.length - 1, value + 1))

  return (
    <div className="space-y-4">
      <div className="p-4 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl shadow-sm">
        <div className="relative w-full h-[26rem]">
          <svg viewBox="0 0 100 100" className="absolute inset-0 h-full w-full">
            <defs>
              <marker id="arrow-head" markerWidth="6" markerHeight="6" refX="4" refY="3" orient="auto">
                <path d="M0,0 L0,6 L6,3 z" fill="currentColor" />
              </marker>
            </defs>
            {lanes.map((lane) => (
              <g key={lane.id}>
                <line
                  x1={lane.x}
                  y1={12}
                  x2={lane.x}
                  y2={88}
                  stroke="rgba(148, 163, 184, 0.35)"
                  strokeWidth={0.8}
                  strokeDasharray="4 4"
                />
                <text
                  x={lane.x}
                  y={92}
                  textAnchor="middle"
                  fontSize={3.2}
                  fill="#475569"
                >
                  {lane.label}
                </text>
              </g>
            ))}

            {positionedMessages.map((message) => {
              const isFocused = focusMessages.has(message.id)
              const color = isFocused ? '#2563eb' : 'rgba(148, 163, 184, 0.7)'
              return (
                <g key={message.id}>
                  <line
                    x1={message.fromPos.x}
                    y1={message.fromPos.y}
                    x2={message.toPos.x}
                    y2={message.toPos.y}
                    stroke={color}
                    strokeWidth={isFocused ? 1.6 : 1.1}
                    markerEnd="url(#arrow-head)"
                  />
                  {message.label && (
                    <text
                      x={(message.fromPos.x + message.toPos.x) / 2}
                      y={(message.fromPos.y + message.toPos.y) / 2 - 2}
                      textAnchor="middle"
                      fontSize={2.8}
                      fill={isFocused ? '#1d4ed8' : '#475569'}
                    >
                      {message.label}
                    </text>
                  )}
                </g>
              )
            })}

            {positionedEvents.map((event) => {
              const isFocused = focusEvents.has(event.id)
              const strokeColor = isFocused ? '#1d4ed8' : '#94a3b8'
              let fill = '#e2e8f0'
              if (event.type === 'send') fill = '#fde68a'
              if (event.type === 'receive') fill = '#dcfce7'
              if (event.type === 'internal') fill = '#e0e7ff'
              if (isFocused) fill = '#bfdbfe'

              return (
                <g key={event.id}>
                  <circle
                    cx={event.x}
                    cy={event.y}
                    r={3.2}
                    fill={fill}
                    stroke={strokeColor}
                    strokeWidth={isFocused ? 1.6 : 1.1}
                  />
                  <text
                    x={event.x}
                    y={event.y - 5.5}
                    textAnchor="middle"
                    fontSize={3.0}
                    fill="#1e293b"
                    fontWeight={600}
                  >
                    {event.label}
                  </text>
                </g>
              )
            })}
          </svg>
        </div>
        <div className="mt-2 text-xs text-slate-500 flex gap-4 justify-center">
          <span>⚪️ interne</span>
          <span>🟡 envoi</span>
          <span>🟢 réception</span>
          <span>🔵 focus</span>
        </div>
      </div>

      <div className="space-y-3">
        <div className="flex items-center justify-between gap-3 flex-wrap">
          <div className="flex gap-2">{
            steps.map((timelineStep, index) => (
              <button
                key={timelineStep.title + index}
                onClick={() => setCurrentStep(index)}
                className={`px-3 py-1 text-sm rounded-full transition-colors ${
                  index === currentStep
                    ? 'bg-blue-600 text-white shadow-sm'
                    : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:bg-slate-200 dark:hover:bg-slate-700'
                }`}
              >
                {index + 1}. {timelineStep.title}
              </button>
            ))
          }</div>
          <div className="flex gap-2 items-center">
            <button
              onClick={goPrev}
              disabled={currentStep === 0}
              className="px-3 py-1.5 text-sm rounded-md bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200 disabled:opacity-50 disabled:cursor-not-allowed hover:bg-slate-200 dark:hover:bg-slate-700"
            >
              ← Précédent
            </button>
            <span className="text-xs text-slate-500">
              Étape {currentStep + 1} / {steps.length}
            </span>
            <button
              onClick={goNext}
              disabled={currentStep === steps.length - 1}
              className="px-3 py-1.5 text-sm rounded-md bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200 disabled:opacity-50 disabled:cursor-not-allowed hover:bg-slate-200 dark:hover:bg-slate-700"
            >
              Suivant →
            </button>
          </div>
        </div>
        <div className="p-4 rounded-lg bg-blue-50 dark:bg-blue-900/30 text-blue-900 dark:text-blue-100 border border-blue-200/70 dark:border-blue-800/60">
          <h3 className="font-semibold mb-1">{step.title}</h3>
          <p className="text-sm leading-relaxed">{step.description}</p>
        </div>
      </div>
    </div>
  )
}
