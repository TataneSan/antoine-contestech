export type Token = { type: 'ident'|'op'|'lparen'|'rparen'|'const'; value: string }

export function tokenize(input: string): Token[] {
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
    const two = s.slice(i, i+2)
    const three = s.slice(i, i+3)
    if (['->','=>'].includes(two) || ['<->','<=>'].includes(three) || ['↔','⇒'].includes(ch)) {
      if (three === '<->' || three === '<=>') { out.push({ type:'op', value:'<->' }); i+=3; continue }
      if (two === '->' || two === '=>') { out.push({ type:'op', value:'->' }); i+=2; continue }
      if (ch === '↔') { out.push({ type:'op', value:'<->' }); i+=1; continue }
      if (ch === '⇒') { out.push({ type:'op', value:'->' }); i+=1; continue }
    }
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

export type Node = 
  | { kind:'const'; value:boolean }
  | { kind:'ident'; name:string }
  | { kind:'unop'; op:'!'; arg:Node }
  | { kind:'binop'; op:'&'|'|'|'^'|'->'|'<->'; left:Node; right:Node }

export function parseExpression(tokens: Token[]): Node {
  let i = 0
  const peek = () => tokens[i]
  const consume = () => tokens[i++]
  const expect = (type:Token['type'], value?:string) => {
    const t = consume()
    if (!t || t.type !== type || (value && t.value !== value)) throw new Error(`Attendu ${value || type}`)
    return t
  }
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
  if (i !== tokens.length) throw new Error('Entrée excédentaire après la fin de l’expression')
  return ast
}

export function evalNode(node: Node, env: Record<string, boolean>): boolean {
  switch (node.kind) {
    case 'const': return node.value
    case 'ident': return !!env[node.name]
    case 'unop': return !evalNode(node.arg, env)
    case 'binop': {
      const a = evalNode(node.left, env)
      const b = evalNode(node.right, env)
      switch (node.op) {
        case '&': return a && b
        case '|': return a || b
        case '^': return (a || b) && !(a && b)
        case '->': return (!a) || b
        case '<->': return a === b
      }
    }
  }
}

export function collectVars(tokens: Token[]): string[] {
  const set = new Set<string>()
  for (const t of tokens) if (t.type==='ident') set.add(t.value)
  return Array.from(set)
}

export function generateAssignments(vars: string[]): Record<string, boolean>[] {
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

