"use client"
import { useState } from 'react'
import { VennJoin } from './VennJoin'

type JoinKind = 'inner' | 'left' | 'right' | 'full' | 'semi' | 'anti'

export function JoinBuilder() {
  const [left, setLeft] = useState('users u')
  const [right, setRight] = useState('orders o')
  const [on, setOn] = useState('o.user_id = u.id')
  const [kind, setKind] = useState<JoinKind>('left')

  const joinSQL = () => {
    const [lt, la] = splitAlias(left)
    const [rt, ra] = splitAlias(right)
    switch (kind) {
      case 'inner':
        return `select *\nfrom ${lt} ${la}\njoin ${rt} ${ra} on ${on};`
      case 'left':
        return `select *\nfrom ${lt} ${la}\nleft join ${rt} ${ra} on ${on};`
      case 'right':
        return `select *\nfrom ${lt} ${la}\nright join ${rt} ${ra} on ${on};`
      case 'full':
        return `-- SQLite: émuler FULL via UNION\nselect *\nfrom ${lt} ${la}\nleft join ${rt} ${ra} on ${on}\nunion\nselect *\nfrom ${lt} ${la}\nright join ${rt} ${ra} on ${on};`
      case 'semi':
        return `select *\nfrom ${lt} ${la}\nwhere exists (select 1 from ${rt} ${ra} where ${on});`
      case 'anti':
        return `select *\nfrom ${lt} ${la}\nwhere not exists (select 1 from ${rt} ${ra} where ${on});`
    }
  }

  return (
    <div className="w-full max-w-3xl rounded-xl border border-slate-200 dark:border-slate-700 bg-white/80 dark:bg-slate-900/60 p-4">
      <div className="grid sm:grid-cols-3 gap-3 mb-3">
        <label className="text-xs text-slate-600 dark:text-slate-300">Table gauche (alias)
          <input value={left} onChange={(e)=>setLeft(e.target.value)} className="mt-1 w-full text-sm rounded border border-slate-300 dark:border-slate-600 bg-white/70 dark:bg-slate-900/40 px-2 py-1" />
        </label>
        <label className="text-xs text-slate-600 dark:text-slate-300">Table droite (alias)
          <input value={right} onChange={(e)=>setRight(e.target.value)} className="mt-1 w-full text-sm rounded border border-slate-300 dark:border-slate-600 bg-white/70 dark:bg-slate-900/40 px-2 py-1" />
        </label>
        <label className="text-xs text-slate-600 dark:text-slate-300">Condition ON
          <input value={on} onChange={(e)=>setOn(e.target.value)} className="mt-1 w-full text-sm rounded border border-slate-300 dark:border-slate-600 bg-white/70 dark:bg-slate-900/40 px-2 py-1" />
        </label>
      </div>

      <div className="flex flex-wrap gap-2 mb-3">
        {(['inner','left','right','full','semi','anti'] as JoinKind[]).map(k => (
          <button key={k} onClick={()=>setKind(k)} className={`px-2 py-1 text-xs rounded border ${kind===k?'border-blue-500 text-blue-600 dark:text-blue-300 bg-blue-50 dark:bg-blue-900/20':'border-slate-300 dark:border-slate-600'}`}>{k.toUpperCase()}</button>
        ))}
      </div>

      <div className="grid md:grid-cols-2 gap-4">
        <div>
          <div className="text-xs font-medium text-slate-600 dark:text-slate-300 mb-1">Visualisation</div>
          <VennJoin initial={kind as any} leftLabel={left} rightLabel={right} />
        </div>
        <div>
          <div className="text-xs font-medium text-slate-600 dark:text-slate-300 mb-1">SQL généré</div>
          <pre className="text-xs rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50/60 dark:bg-slate-800/40 p-3 overflow-auto"><code>{joinSQL()}</code></pre>
        </div>
      </div>
    </div>
  )
}

function splitAlias(s: string): [string, string] {
  const parts = s.trim().split(/\s+/)
  if (parts.length === 1) return [parts[0], '']
  return [parts[0], parts.slice(1).join(' ')]
}

