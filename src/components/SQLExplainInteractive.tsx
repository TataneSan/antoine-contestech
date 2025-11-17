"use client"
import React, { useMemo, useState } from 'react'

type Node = { op: string; children?: Node[] }

function planFor(sql: string): Node {
  const s = sql.toLowerCase()
  const hasJoin = /\bjoin\b/.test(s)
  const hasWhere = /\bwhere\b/.test(s)
  const hasGroup = /\bgroup by\b/.test(s)
  const leaf: Node = { op: hasJoin ? 'Join' : 'Scan' }
  const scanLeft: Node = { op: 'Scan A' }
  const scanRight: Node = { op: hasJoin ? 'Scan B' : '' }
  let root: Node = leaf
  if (hasJoin) leaf.children = [scanLeft, scanRight]
  if (hasWhere) root = { op: 'Filter', children: [root] }
  if (hasGroup) root = { op: 'Aggregate', children: [root] }
  return root
}

function render(node: Node, depth=0): JSX.Element {
  if (!node) return <></>
  return (
    <div style={{ marginLeft: depth*16 }}>
      <div className="text-sm">{node.op}</div>
      {node.children?.map((c,i)=> <div key={i}>{render(c, depth+1)}</div>)}
    </div>
  )
}

export function SQLExplainInteractive() {
  const [sql, setSQL] = useState("select sum(amount) from orders join users using(user_id) where status='paid'")
  const plan = useMemo(()=>planFor(sql), [sql])
  return (
    <div className="w-full max-w-xl space-y-2">
      <textarea value={sql} onChange={e=>setSQL(e.target.value)} rows={4} className="w-full px-2 py-1 border rounded text-sm" />
      <div className="p-2 rounded border border-slate-300 dark:border-slate-700">
        {render(plan)}
      </div>
      <div className="text-xs opacity-70">Plan heuristique simplifié: Scan/Join → Filter → Aggregate</div>
    </div>
  )
}

export default SQLExplainInteractive
