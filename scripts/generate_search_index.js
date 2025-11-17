const fs = require('fs')
const path = require('path')

const ROOT = path.join(__dirname, '..')
const CONTENT = path.join(ROOT, 'src', 'content')
const OUTPUT = path.join(ROOT, 'public', 'search-index.json')

const modules = JSON.parse(fs.readFileSync(path.join(CONTENT, 'modules.json'), 'utf8'))
const slugOverrides = {
  'bases-sql': { 'agg': 'aggregation' },
  'compilation-wasm': { 'limits': 'limitations' },
}

function slugify(text) {
  return text.toLowerCase().replace(/[^a-z0-9\s-]/g, '').trim().replace(/\s+/g, '-')
}

function extractHeadings(file) {
  const src = fs.readFileSync(file, 'utf8')
  const lines = src.split(/\r?\n/)
  const hs = []
  let i = 0
  while (i < lines.length) {
    const line = lines[i]
    const m = /^(#{1,6})\s+(.+)$/.exec(line)
    if (m) {
      const level = m[1].length
      const text = m[2].trim()
      if (level >= 2 && text) {
        let snippet = ''
        let j = i + 1
        let inFence = false
        while (j < lines.length) {
          const ln = lines[j]
          if (/^```/.test(ln)) { inFence = !inFence; j++; continue }
          if (inFence) { j++; continue }
          if (/^#{1,6}\s+/.test(ln)) break
          if (/^\s*$/.test(ln)) { j++; if (snippet) break; else continue }
          if (/^import\s|^<|^\s*\[/.test(ln)) { j++; continue }
          snippet = ln.trim()
          // cap snippet length
          if (snippet.length > 180) snippet = snippet.slice(0, 177) + '…'
          break
        }
        hs.push({ level, text, id: slugify(text), snippet })
      }
      i++
      continue
    }
    i++
  }
  return hs
}

const out = []

for (const m of modules) {
  const id = m.id
  const dir = path.join(CONTENT, id)
  if (!fs.existsSync(dir) || !fs.statSync(dir).isDirectory()) continue
  const intro = path.join(dir, 'index.mdx')
  if (fs.existsSync(intro)) for (const h of extractHeadings(intro)) out.push({ type:'heading', moduleId:id, href:`/modules/${id}#${h.id}`, title:h.text, snippet:h.snippet })
  const slides = path.join(dir, 'slides.mdx')
  if (fs.existsSync(slides)) for (const h of extractHeadings(slides)) out.push({ type:'heading', moduleId:id, href:`/modules/${id}/slides#${h.id}`, title:h.text, snippet:h.snippet })
  const files = fs.readdirSync(dir).filter(f => f.endsWith('.mdx') && f !== 'index.mdx' && f !== 'slides.mdx')
  for (const f of files) {
    const base = f.replace(/\.mdx$/, '')
    const slug = (slugOverrides[id] && slugOverrides[id][base]) || base
    const file = path.join(dir, f)
    for (const h of extractHeadings(file)) out.push({ type:'heading', moduleId:id, href:`/modules/${id}/${slug}#${h.id}`, title:h.text, snippet:h.snippet })
  }
}

fs.mkdirSync(path.dirname(OUTPUT), { recursive: true })
fs.writeFileSync(OUTPUT, JSON.stringify(out, null, 2))
console.log(`Search index written: ${OUTPUT} (${out.length} entries)`) 
