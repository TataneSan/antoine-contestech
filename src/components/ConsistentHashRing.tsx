"use client"
import React, { useMemo, useState } from 'react'

type NodeDef = { id: string }

type Point = { angle: number; nodeId: string }

function hash(s: string) {
  let h = 2166136261 >>> 0
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i)
    h = Math.imul(h, 16777619)
  }
  return h >>> 0
}

function angleFor(s: string) {
  return hash(s) % 360
}

function polarToXY(cx: number, cy: number, r: number, angleDeg: number) {
  const a = (angleDeg - 90) * (Math.PI / 180)
  return { x: cx + r * Math.cos(a), y: cy + r * Math.sin(a) }
}

export function ConsistentHashRing({ initialNodes = 4, replicas = 64 }: { initialNodes?: number; replicas?: number }) {
  const [nodes, setNodes] = useState<NodeDef[]>(() => Array.from({ length: initialNodes }, (_, i) => ({ id: `n${i + 1}` })))
  const [key, setKey] = useState('user:42')

  const ring = useMemo(() => {
    const pts: Point[] = []
    for (const n of nodes) {
      for (let r = 0; r < replicas; r++) {
        pts.push({ angle: angleFor(n.id + ':' + r), nodeId: n.id })
      }
    }
    pts.sort((a, b) => a.angle - b.angle)
    return pts
  }, [nodes, replicas])

  const nodeAngles = useMemo(() => {
    const groups = new Map<string, number[]>()
    for (const p of ring) {
      if (!groups.has(p.nodeId)) groups.set(p.nodeId, [])
      groups.get(p.nodeId)!.push(p.angle)
    }
    const out = new Map<string, number>()
    for (const [id, arr] of groups.entries()) {
      const m = arr.reduce((a, b) => a + b, 0) / arr.length
      out.set(id, m)
    }
    return out
  }, [ring])

  const targetNode = useMemo(() => {
    if (!ring.length) return undefined
    const a = angleFor(key)
    for (const p of ring) if (p.angle >= a) return p.nodeId
    return ring[0].nodeId
  }, [ring, key])

  const width = 420
  const height = 320
  const cx = width / 2
  const cy = height / 2
  const R = 120

  function addNode() {
    const nextIndex = nodes.length + 1
    setNodes([...nodes, { id: `n${nextIndex}` }])
  }

  function removeNode() {
    if (!nodes.length) return
    setNodes(nodes.slice(0, -1))
  }

  return (
    <div className="w-full max-w-xl">
      <div className="flex items-center gap-2 mb-2">
        <input value={key} onChange={e => setKey(e.target.value)} className="px-2 py-1 rounded border border-gray-300 dark:border-gray-700 bg-white dark:bg-neutral-900 text-sm w-full" />
        <button onClick={addNode} className="px-2 py-1 text-sm rounded bg-blue-600 text-white">+ nœud</button>
        <button onClick={removeNode} className="px-2 py-1 text-sm rounded bg-gray-600 text-white" disabled={nodes.length<=1}>− nœud</button>
      </div>
      <svg width={width} height={height} className="block mx-auto">
        <defs>
          <linearGradient id="ringGradient" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#93c5fd" />
            <stop offset="100%" stopColor="#3b82f6" />
          </linearGradient>
        </defs>
        <circle cx={cx} cy={cy} r={R} fill="none" stroke="url(#ringGradient)" strokeWidth={6} opacity={0.5} />
        {ring.map((p, i) => {
          const { x, y } = polarToXY(cx, cy, R, p.angle)
          return <circle key={i} cx={x} cy={y} r={2} fill={p.nodeId === targetNode ? '#ef4444' : '#9ca3af'} />
        })}
        {[...nodeAngles.entries()].map(([id, a]) => {
          const { x, y } = polarToXY(cx, cy, R, a)
          const sel = id === targetNode
          return (
            <g key={id}>
              <circle cx={x} cy={y} r={sel ? 9 : 7} fill={sel ? '#ef4444' : '#0ea5e9'} />
              <text x={x} y={y - (sel ? 14 : 12)} textAnchor="middle" fontSize={12} className="fill-[rgb(var(--fg))]" >{id}</text>
            </g>
          )
        })}
        {(() => {
          if (!targetNode) return null
          const a = angleFor(key)
          const { x, y } = polarToXY(cx, cy, R + 24, a)
          return <text x={x} y={y} textAnchor="middle" fontSize={12} className="fill-[rgb(var(--fg))]">clé → {key}</text>
        })()}
      </svg>
      <div className="text-sm text-center">Destination actuelle: <span className="font-semibold">{targetNode ?? 'aucun'}</span></div>
    </div>
  )
}

export default ConsistentHashRing
