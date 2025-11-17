"use client"

import React, { useMemo, useState } from "react"
import { Card, CardContent } from "./ui/card"
import { Button } from "./ui/button"

function toHexByte(n: number) {
  return n.toString(16).toUpperCase().padStart(2, "0")
}
function toBinByte(n: number) {
  return n.toString(2).padStart(8, "0")
}
function toUPlus(cp: number) {
  const hex = cp.toString(16).toUpperCase()
  if (hex.length <= 4) return "U+" + hex.padStart(4, "0")
  return "U+" + hex
}

export function UTF8EncoderVisualizer() {
  const [text, setText] = useState("é café 🙂")
  const encoder = useMemo(() => new TextEncoder(), [])
  const decoder = useMemo(() => new TextDecoder("utf-8", { fatal: true }), [])

  // Découpage par points de code (for..of itère les points de code)
  const codepoints = useMemo(() => {
    const arr: { ch: string; cp: number; bytes: number[] }[] = []
    for (const ch of text) {
      const cp = ch.codePointAt(0)!
      const bytes = Array.from(encoder.encode(ch))
      arr.push({ ch, cp, bytes })
    }
    return arr
  }, [text, encoder])

  const allBytes = useMemo(() => Uint8Array.from(codepoints.flatMap((c) => c.bytes)), [codepoints])

  // Troncature d'octets pour illustrer les erreurs de découpe
  const [sliceLen, setSliceLen] = useState(5)
  const slice = useMemo(() => allBytes.slice(0, Math.min(Math.max(0, sliceLen), allBytes.length)), [allBytes, sliceLen])

  const decodeResult = useMemo(() => {
    try {
      const s = decoder.decode(slice)
      return { ok: true as const, value: s }
    } catch (e: any) {
      return { ok: false as const, error: String(e) }
    }
  }, [decoder, slice])

  const [showBinary, setShowBinary] = useState(false)

  return (
    <Card className="p-0">
      <CardContent className="p-4 sm:p-6 space-y-4">
        <div className="flex flex-col gap-2">
          <label className="text-sm font-medium text-slate-700 dark:text-slate-200">Texte à encoder (UTF‑8)</label>
          <textarea
            value={text}
            onChange={(e) => setText(e.target.value)}
            rows={3}
            className="w-full rounded border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 p-2 text-sm"
            placeholder="Saisissez du texte (emoji, accents, etc.)"
          />
        </div>

        <div className="grid sm:grid-cols-2 gap-4">
          <div>
            <div className="text-sm font-semibold mb-2">Points de code</div>
            <div className="flex flex-wrap gap-2">
              {codepoints.length === 0 ? (
                <span className="text-slate-500 text-sm">Aucun caractère</span>
              ) : (
                codepoints.map((c, i) => (
                  <div
                    key={i}
                    className="rounded-md border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/60 px-2 py-1 text-xs"
                    title={`Caractère: ${JSON.stringify(c.ch)}`}
                  >
                    <span className="mr-2">{c.ch}</span>
                    <span className="font-mono text-[11px] text-slate-700 dark:text-slate-300">{toUPlus(c.cp)}</span>
                  </div>
                ))
              )}
            </div>
          </div>

          <div>
            <div className="flex items-center justify-between mb-2">
              <div className="text-sm font-semibold">Octets UTF‑8</div>
              <Button size="sm" variant="secondary" onClick={() => setShowBinary((s) => !s)}>
                {showBinary ? "Voir hex" : "Voir binaire"}
              </Button>
            </div>

            <div className="flex flex-wrap gap-2">
              {codepoints.length === 0 ? (
                <span className="text-slate-500 text-sm">(aucun)</span>
              ) : (
                codepoints.map((c, i) => (
                  <div key={i} className="rounded border border-emerald-300/60 dark:border-emerald-800/60 bg-emerald-50 dark:bg-emerald-900/20 p-2">
                    <div className="text-[11px] mb-1 text-slate-600 dark:text-slate-300">
                      {JSON.stringify(c.ch)} ({c.bytes.length} octet{c.bytes.length > 1 ? "s" : ""})
                    </div>
                    <div className="flex gap-1 flex-wrap">
                      {c.bytes.map((b, j) => (
                        <span key={j} className="font-mono text-[11px] px-1.5 py-0.5 rounded bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700">
                          {showBinary ? toBinByte(b) : toHexByte(b)}
                        </span>
                      ))}
                    </div>
                  </div>
                ))
              )}
            </div>

            <div className="mt-3 text-xs text-slate-700 dark:text-slate-300">
              Longueurs: {text.length} caractère(s), {allBytes.length} octet(s) (UTF‑8)
            </div>
          </div>
        </div>

        <div className="border-t border-slate-200 dark:border-slate-700 pt-4 space-y-3">
          <div className="text-sm font-semibold">Expérimenter une troncature d’octets</div>
          <div className="flex items-center gap-3">
            <input
              type="range"
              min={0}
              max={Math.max(0, allBytes.length)}
              value={sliceLen}
              onChange={(e) => setSliceLen(Number(e.target.value))}
              className="w-56"
            />
            <span className="text-xs text-slate-600 dark:text-slate-300">{slice.length} / {allBytes.length} octets</span>
          </div>

          <div className="flex flex-wrap gap-1 items-center">
            {slice.length === 0 ? (
              <span className="text-slate-500 text-xs">(vide)</span>
            ) : (
              Array.from(slice).map((b, i) => (
                <span key={i} className="font-mono text-[11px] px-1.5 py-0.5 rounded bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700">
                  {toHexByte(b)}
                </span>
              ))
            )}
          </div>

          {decodeResult.ok ? (
            <div className="text-xs">
              <span className="text-green-700 dark:text-green-400 font-medium">Décodage OK</span> → {JSON.stringify(decodeResult.value)}
            </div>
          ) : (
            <div className="text-xs">
              <span className="text-red-700 dark:text-red-400 font-medium">Décodage invalide</span> — tronqué en plein caractère UTF‑8.
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  )
}
