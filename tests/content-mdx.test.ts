import { describe, it, expect } from 'vitest'
import { readFile, readdir } from 'node:fs/promises'
import { join } from 'node:path'

describe('MDX content completeness', () => {
  it('every MDX has a top-level heading and no obvious TODO markers', async () => {
    async function walk(dir: string, acc: string[] = []) {
      const entries = await readdir(dir, { withFileTypes: true })
      for (const e of entries) {
        const p = join(dir, e.name)
        if (e.isDirectory()) await walk(p, acc)
        else if (e.isFile() && p.endsWith('.mdx')) acc.push(p)
      }
      return acc
    }
    const files = await walk('src/content')
    expect(files.length).toBeGreaterThan(0)
    const offenders: string[] = []
    const todos: string[] = []
    for (const f of files) {
      const text = await readFile(f, 'utf8')
      const lines = text.split(/\r?\n/)
      const hasH1 = lines.some(l => /^#\s+/.test(l))
      if (!hasH1 || lines.filter(l => l.trim().length > 0).length < 2) {
        offenders.push(f)
      }
      if (/\bTODO\b|\bTBD\b/i.test(text)) {
        todos.push(f)
      }
    }
    if (offenders.length) {
      // Provide readable diff
      throw new Error('MDX missing H1 or too short:\n' + offenders.join('\n'))
    }
    if (todos.length) {
      throw new Error('MDX contains TODO/TBD markers:\n' + todos.join('\n'))
    }
  })
})
