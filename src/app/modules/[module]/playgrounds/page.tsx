"use client"
import { registry } from '@/content/registry'
import { notFound } from 'next/navigation'
import { EditorPlayground } from '@/components/EditorPlayground'
import { WasmPlayground } from '@/components/WasmPlayground'

export default function PlaygroundsPage({ params }: { params:{ module:string }}) {
  const mod = registry[params.module]
  if (!mod) return notFound()
  const pgs = mod.playgrounds || []
  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-semibold">Playgrounds — {mod.title}</h1>
      {pgs.map(p => (
        <section key={p.id} className="space-y-2">
          <h2 className="text-xl font-medium">{p.title}</h2>
          {p.kind === 'wasm' ? (
            <WasmPlayground base64={p.base64!} />
          ) : (
            <EditorPlayground language={p.kind as any} initialCode={p.initialCode || ''} />
          )}
        </section>
      ))}
      {pgs.length === 0 && <p>Aucun playground défini.</p>}
    </div>
  )
}
