"use client"
import { useState } from 'react'
import { instantiateBase64Wasm } from '@/lib/wasm-utils'

export function WasmPlayground({ base64 }:{ base64:string }) {
  const [out, setOut] = useState<string>('')
  async function run() {
    try {
      const inst = await instantiateBase64Wasm(base64)
      // @ts-ignore
      const f = inst.exports?.f as Function | undefined
      setOut('f() = ' + (typeof f === 'function' ? f() : 'n/d'))
    } catch (e:any) {
      setOut('Erreur: ' + (e?.message || String(e)))
    }
  }
  return (
    <div className="border rounded p-3 space-y-2">
      <div className="text-sm text-gray-600">Exécute un module WASM (base64) qui exporte f().</div>
      <button className="px-3 py-1 bg-blue-600 text-white rounded" onClick={run}>Run</button>
      <pre className="bg-gray-900 text-gray-100 p-2 rounded min-h-10">{out}</pre>
    </div>
  )
}

