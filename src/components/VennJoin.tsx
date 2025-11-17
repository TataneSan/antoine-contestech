"use client"
import { useState } from 'react'

type Join = 'inner' | 'left' | 'right' | 'full' | 'semi' | 'anti'

type Props = {
  initial?: Join
  leftLabel?: string
  rightLabel?: string
}

// Petit Venn interactif pour illustrer les jointures
export function VennJoin({ initial = 'inner', leftLabel = 'L', rightLabel = 'R' }: Props) {
  const [kind, setKind] = useState<Join>(initial)

  const Button = ({ k, label }: { k: Join; label: string }) => (
    <button
      onClick={() => setKind(k)}
      className={`px-2 py-1 text-xs rounded-full border transition ${
        kind === k
          ? 'border-blue-500 text-blue-600 dark:text-blue-300 bg-blue-50 dark:bg-blue-900/20'
          : 'border-slate-300 dark:border-slate-600 hover:bg-slate-100 dark:hover:bg-slate-800'
      }`}
    >
      {label}
    </button>
  )

  const explain: Record<Join, string> = {
    inner: 'L ∩ R — correspondances seulement',
    left: 'Tout L, R si match sinon NULL',
    right: 'Tout R, L si match sinon NULL',
    full: 'Tout L ∪ tout R ; NULL si pas de match',
    semi: 'Filtrer L s’il existe un match (EXISTS)',
    anti: 'Filtrer L sans match (NOT EXISTS)',
  }

  return (
    <div className="w-full max-w-xl mx-auto">
      <div className="flex flex-wrap gap-2 mb-3">
        <Button k="inner" label="INNER" />
        <Button k="left" label="LEFT" />
        <Button k="right" label="RIGHT" />
        <Button k="full" label="FULL" />
        <Button k="semi" label="SEMI (EXISTS)" />
        <Button k="anti" label="ANTI (NOT EXISTS)" />
      </div>

      <div className="rounded-xl border border-slate-200 dark:border-slate-700 bg-white/80 dark:bg-slate-900/60 p-3">
        <svg viewBox="0 0 240 140" className="w-full h-auto">
          <defs>
            <clipPath id="clipL">
              <circle cx="90" cy="70" r="54" />
            </clipPath>
            <clipPath id="clipR">
              <circle cx="150" cy="70" r="54" />
            </clipPath>
          </defs>

          {/* Bases */}
          <circle cx="90" cy="70" r="54" fill="#93c5fd22" stroke="#60a5fa" />
          <circle cx="150" cy="70" r="54" fill="#34d39922" stroke="#10b981" />

          {/* Intersections/Highlights */}
          {/* INNER: intersection L∩R = L clip R */}
          {kind === 'inner' && (
            <g clipPath="url(#clipR)">
              <circle cx="90" cy="70" r="54" fill="#6366f1" fillOpacity={0.35} />
            </g>
          )}
          {/* LEFT: tout L */}
          {kind === 'left' && (
            <circle cx="90" cy="70" r="54" fill="#60a5fa" fillOpacity={0.35} />
          )}
          {/* RIGHT: tout R */}
          {kind === 'right' && (
            <circle cx="150" cy="70" r="54" fill="#10b981" fillOpacity={0.35} />
          )}
          {/* FULL: L ∪ R — colorer les deux */}
          {kind === 'full' && (
            <>
              <circle cx="90" cy="70" r="54" fill="#60a5fa" fillOpacity={0.28} />
              <circle cx="150" cy="70" r="54" fill="#10b981" fillOpacity={0.28} />
            </>
          )}
          {/* SEMI: surligner L, accentuer l’intersection */}
          {kind === 'semi' && (
            <>
              <circle cx="90" cy="70" r="54" fill="#60a5fa" fillOpacity={0.2} />
              <g clipPath="url(#clipR)">
                <circle cx="90" cy="70" r="54" fill="#6366f1" fillOpacity={0.35} />
              </g>
            </>
          )}
          {/* ANTI: L sans match (illustré en atténuant l’intersection) */}
          {kind === 'anti' && (
            <>
              <circle cx="90" cy="70" r="54" fill="#60a5fa" fillOpacity={0.28} />
              <g clipPath="url(#clipR)">
                <rect x="0" y="0" width="240" height="140" fill="#fff" fillOpacity={0.6} />
              </g>
            </>
          )}

          {/* Labels */}
          <text x="70" y="24" className="text-[10px] fill-slate-600 dark:fill-slate-300">{leftLabel}</text>
          <text x="160" y="24" className="text-[10px] fill-slate-600 dark:fill-slate-300">{rightLabel}</text>
        </svg>

        <div className="mt-2 text-sm text-slate-700 dark:text-slate-300">{explain[kind]}</div>
      </div>
    </div>
  )
}

