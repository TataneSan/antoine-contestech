"use client"
/* eslint-disable react/no-unescaped-entities */
import { useMemo, useState } from 'react'
import { StepByStepAnimation } from '@/components/StepByStepAnimation'

type Token = { type: 'ident'|'op'|'lparen'|'rparen'|'const'; value: string }

function tokenize(input: string): Token[] {
  const s = input.trim()
  const out: Token[] = []
  let i = 0
  while (i < s.length) {
    const ch = s[i]
    if (/\s/.test(ch)) { i++; continue }
    if (/[A-Za-z_]/.test(ch)) {
      let j = i+1
      while (j < s.length && /[A-Za-z0-9_]/.test(s[j])) j++
      const name = s.slice(i,j)
      const lower = name.toLowerCase()
      if (lower === 'true' || lower === 'false') out.push({ type:'const', value: lower })
      else out.push({ type:'ident', value: name })
      i = j; continue
    }
    if (ch === '(') { out.push({ type:'lparen', value: ch }); i++; continue }
    if (ch === ')') { out.push({ type:'rparen', value: ch }); i++; continue }
    // Multi-char operators
    const two = s.slice(i, i+2)
    const three = s.slice(i, i+3)
    if (['->','=>'].includes(two) || ['<->'].includes(three) || ['<=>'].includes(three) || ['↔','⇒'].includes(ch)) {
      if (three === '<->' || three === '<=>') { out.push({ type:'op', value:'<->' }); i+=3; continue }
      if (two === '->' || two === '=>') { out.push({ type:'op', value:'->' }); i+=2; continue }
      if (ch === '↔') { out.push({ type:'op', value:'<->' }); i+=1; continue }
      if (ch === '⇒') { out.push({ type:'op', value:'->' }); i+=1; continue }
    }
    // Single-char operators (normalize)
    const opMap: Record<string,string> = {
      '!':'!', '~':'!', '¬':'!',
      '&':'&', '∧':'&', '⋀':'&', '∩':'&',
      '|':'|', '∨':'|', '⋁':'|', '∪':'|',
      '^':'^', '⊕':'^',
    }
    if (opMap[ch]) { out.push({ type:'op', value: opMap[ch] }); i++; continue }
    throw new Error(`Caractère inattendu: '${ch}'`)
  }
  return out
}

type Node = 
  | { kind:'const'; value:boolean }
  | { kind:'ident'; name:string }
  | { kind:'unop'; op:'!'; arg:Node }
  | { kind:'binop'; op:'&'|'|'|'^'|'->'|'<->'; left:Node; right:Node }

function parseExpression(tokens: Token[]): Node {
  let i = 0
  const peek = () => tokens[i]
  const consume = () => tokens[i++]
  const expect = (type:Token['type'], value?:string) => {
    const t = consume()
    if (!t || t.type !== type || (value && t.value !== value)) throw new Error(`Attendu ${value || type}`)
    return t
  }

  // Precedence: ! > & > ^ > | > -> > <->
  const parsePrimary = ():Node => {
    const t = peek()
    if (!t) throw new Error('Expression incomplète')
    if (t.type === 'const') { consume(); return { kind:'const', value: t.value === 'true' } }
    if (t.type === 'ident') { consume(); return { kind:'ident', name: t.value } }
    if (t.type === 'lparen') { consume(); const e = parseEquiv(); expect('rparen'); return e }
    if (t.type === 'op' && t.value === '!') { consume(); return { kind:'unop', op:'!', arg: parsePrimary() } }
    throw new Error(`Jeton inattendu: ${t.type} ${t.value}`)
  }
  const parseAnd = ():Node => {
    let node = parsePrimary()
    while (peek() && peek()!.type==='op' && peek()!.value==='&') { consume(); node = { kind:'binop', op:'&', left: node, right: parsePrimary() } }
    return node
  }
  const parseXor = ():Node => {
    let node = parseAnd()
    while (peek() && peek()!.type==='op' && peek()!.value==='^') { consume(); node = { kind:'binop', op:'^', left: node, right: parseAnd() } }
    return node
  }
  const parseOr = ():Node => {
    let node = parseXor()
    while (peek() && peek()!.type==='op' && peek()!.value==='|') { consume(); node = { kind:'binop', op:'|', left: node, right: parseXor() } }
    return node
  }
  const parseImplies = ():Node => {
    let node = parseOr()
    while (peek() && peek()!.type==='op' && peek()!.value==='->') { consume(); node = { kind:'binop', op:'->', left: node, right: parseOr() } }
    return node
  }
  const parseEquiv = ():Node => {
    let node = parseImplies()
    while (peek() && peek()!.type==='op' && peek()!.value==='<->') { consume(); node = { kind:'binop', op:'<->', left: node, right: parseImplies() } }
    return node
  }

  const ast = parseEquiv()
  if (i !== tokens.length) throw new Error('Entrée excédentaire après la fin de l\'expression')
  return ast
}

function evalNode(node: Node, env: Record<string, boolean>): boolean {
  switch (node.kind) {
    case 'const': return node.value
    case 'ident': return !!env[node.name]
    case 'unop': return !evalNode(node.arg, env)
    case 'binop': {
      const binopNode = node as { kind: 'binop'; op: '&'|'|'|'^'|'->'|'<->'; left: Node; right: Node }
      const a = evalNode(binopNode.left, env)
      const b = evalNode(binopNode.right, env)
      switch (binopNode.op) {
        case '&': return a && b
        case '|': return a || b
        case '^': return (a || b) && !(a && b)
        case '->': return (!a) || b
        case '<->': return a === b
        default: throw new Error(`Opérateur non supporté: ${binopNode.op}`)
      }
    }
    default: throw new Error(`Type de nœud non supporté: ${(node as any).kind}`)
  }
}

function collectVars(tokens: Token[]): string[] {
  const set = new Set<string>()
  for (const t of tokens) if (t.type==='ident') set.add(t.value)
  return Array.from(set)
}

function generateAssignments(vars: string[]): Record<string, boolean>[] {
  const n = vars.length
  const rows: Record<string, boolean>[] = []
  const total = 1 << n
  for (let m=0; m<total; m++) {
    const env: Record<string, boolean> = {}
    for (let i=0; i<n; i++) env[vars[i]] = !!(m & (1 << (n-1-i)))
    rows.push(env)
  }
  return rows
}

export function TruthTableBuilder({ initialExpression = 'p -> (q | r)' }: { initialExpression?: string }) {
  const [expr, setExpr] = useState(initialExpression)
  const [displayAs01, setDisplayAs01] = useState(true)
  const [parseError, setParseError] = useState<string | null>(null)

  const normalized = useMemo(() =>
    expr
      .replace(/\\/g,'')
      .replace(/[∨]/g,'|')
      .replace(/[∧]/g,'&')
      .replace(/\bor\b/gi,'|')
      .replace(/\band\b/gi,'&')
      .replace(/\bxor\b/gi,'^')
      .replace(/⇒/g,'->')
      .replace(/↔/g,'<->')
  , [expr])

  const { tokens, ast, vars } = useMemo(() => {
    try {
      const t = tokenize(normalized)
      const a = parseExpression(t)
      const v = collectVars(t)
      setParseError(null)
      return { tokens: t, ast: a, vars: v }
    } catch (e:any) {
      setParseError(e.message || String(e))
      return { tokens: [], ast: null as any, vars: [] as string[] }
    }
  }, [normalized])

  const rows = useMemo(() => (vars.length && ast) ? generateAssignments(vars) : [], [vars, ast])
  const results = useMemo(() => rows.map(r => ast ? evalNode(ast, r) : false), [rows, ast])
  const totalTrue = results.filter(Boolean).length
  const summary = useMemo(() => {
    if (!rows.length) return ''
    if (totalTrue === rows.length) return 'Tautologie'
    if (totalTrue === 0) return 'Contradiction'
    return 'Satisfaisable'
  }, [rows.length, totalTrue])

  const maxVars = 6
  const tooMany = vars.length > maxVars

  const renderBool = (b: boolean) => displayAs01 ? (b ? '1' : '0') : (b ? 'Vrai' : 'Faux')

  return (
    <div className="space-y-4">
      <StepByStepAnimation>
        <div data-title="Expression" className="space-y-3">
          <div className="text-sm text-muted">Saisir une expression logique. Opérateurs: ¬ ! ~, ∧ & &&, ∨ | ||, ⊕ ^, → -&gt;, ↔ &lt;-&gt;. Parenthèses ( ).</div>
          <div className="flex gap-2">
            <input
              className="flex-1 px-3 py-2 border border-slate-300 dark:border-slate-600 rounded-md bg-white dark:bg-slate-700 text-slate-900 dark:text-slate-100"
              placeholder="Ex: (p ∨ q) → r"
              value={expr}
              onChange={e => setExpr(e.target.value)}
            />
            <label className="text-sm flex items-center gap-2 px-2">
              <input type="checkbox" checked={displayAs01} onChange={e=>setDisplayAs01(e.target.checked)} />
              0/1
            </label>
          </div>
          {parseError ? (
            <div className="text-sm text-red-600 dark:text-red-400">Erreur de syntaxe: {parseError}</div>
          ) : (
            <div className="text-sm text-emerald-700 dark:text-emerald-400">Variables détectées: {vars.join(', ') || '—'}</div>
          )}
        </div>

        <div data-title="Combinaisons" className="space-y-2">
          <div className="text-sm text-muted">Nombre de variables: {vars.length || '—'} {tooMany && '(trop de variables pour un tableau complet)'}.</div>
          {!tooMany && vars.length>0 && (
            <div className="overflow-auto">
              <table className="min-w-full text-sm border border-slate-200 dark:border-slate-700 rounded-md">
                <thead>
                  <tr className="bg-slate-50 dark:bg-slate-800">
                    {vars.map(v => <th key={v} className="px-2 py-1 text-left border-b border-slate-200 dark:border-slate-700">{v}</th>)}
                  </tr>
                </thead>
                <tbody>
                  {rows.slice(0, Math.min(8, rows.length)).map((env, idx) => (
                    <tr key={idx} className="odd:bg-white even:bg-slate-50 dark:odd:bg-slate-900 dark:even:bg-slate-800">
                      {vars.map(v => <td key={v} className="px-2 py-1">{renderBool(env[v])}</td>)}
                    </tr>
                  ))}
                </tbody>
              </table>
              {rows.length>8 && <div className="text-xs text-muted mt-1">Aperçu des 8 premières lignes sur {rows.length}.</div>}
            </div>
          )}
        </div>

        <div data-title="Évaluation" className="space-y-2">
          {!tooMany && vars.length>0 && (
            <div className="overflow-auto">
              <table className="min-w-full text-sm border border-slate-200 dark:border-slate-700 rounded-md">
                <thead>
                  <tr className="bg-slate-50 dark:bg-slate-800">
                    {vars.map(v => <th key={v} className="px-2 py-1 text-left border-b border-slate-200 dark:border-slate-700">{v}</th>)}
                    <th className="px-2 py-1 text-left border-b border-slate-200 dark:border-slate-700">{expr || 'Expression'}</th>
                  </tr>
                </thead>
                <tbody>
                  {rows.map((env, idx) => (
                    <tr key={idx} className="odd:bg-white even:bg-slate-50 dark:odd:bg-slate-900 dark:even:bg-slate-800">
                      {vars.map(v => <td key={v} className="px-2 py-1">{renderBool(env[v])}</td>)}
                      <td className="px-2 py-1 font-medium">{renderBool(results[idx])}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
          {vars.length===0 && <div className="text-sm text-muted">Saisissez une expression pour générer la table de vérité.</div>}
        </div>

        <div data-title="Synthèse" className="space-y-1 text-sm">
          <div>Statut: <span className="font-medium">{summary || '—'}</span></div>
          {!tooMany && rows.length>0 && (
            <div>
              Vraies: {totalTrue} / {rows.length}
            </div>
          )}
          {tooMany && (
            <div className="text-yellow-700 dark:text-yellow-300">Trop de variables ({vars.length}) — limitons à {maxVars} pour l&apos;affichage.</div>
          )}
        </div>
      </StepByStepAnimation>
    </div>
  )
}
