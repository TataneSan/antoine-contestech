"use client"
import { useState } from 'react'

export function Details({ summary = 'Solution', children }:{ summary?: string; children?: any }) {
  const [open, setOpen] = useState(false)
  return (
    <div className="border rounded-md bg-white dark:bg-gray-900 border-gray-200 dark:border-gray-700">
      <button
        type="button"
        onClick={()=>setOpen(v=>!v)}
        className="w-full text-left px-3 py-2 text-sm font-medium hover:bg-gray-50 dark:hover:bg-gray-800"
        aria-expanded={open}
      >
        {open ? '▼' : '▶'} {summary}
      </button>
      {open && (
        <div className="px-3 pb-3 text-sm text-gray-700 dark:text-gray-300">{children}</div>
      )}
    </div>
  )
}

