// Simple script pour générer des datasets synthétiques
import { writeFileSync, mkdirSync } from 'fs'
import { join } from 'path'

function ensureDir(p:string) { try { mkdirSync(p, { recursive: true }) } catch {} }

function ecommerce(n=50) {
  const users = Array.from({length:n}, (_,i)=>({ id:i+1, name:`User${i+1}` }))
  const orders = Array.from({length:n*2}, (_,i)=>({ id:i+1, user_id: (i % n)+1, total: +(Math.random()*100).toFixed(2) }))
  return { users, orders }
}

function graphs(n=10) {
  const nodes = Array.from({length:n}, (_,i)=>({ id:i }))
  const edges = Array.from({length:n*2}, ()=>({ from: Math.floor(Math.random()*n), to: Math.floor(Math.random()*n) }))
  return { nodes, edges }
}

function irisLike(n=150) {
  const rnd = () => +(Math.random()*3+1).toFixed(2)
  const rows = Array.from({length:n}, ()=>({ sepal_l:rnd(), sepal_w:rnd(), petal_l:rnd(), petal_w:rnd(), label: ['setosa','versicolor','virginica'][Math.floor(Math.random()*3)] }))
  return rows
}

function main() {
  const out = join(process.cwd(), 'public', 'assets', 'datasets')
  ensureDir(out)
  writeFileSync(join(out,'ecommerce.json'), JSON.stringify(ecommerce(), null, 2))
  writeFileSync(join(out,'graphs.json'), JSON.stringify(graphs(), null, 2))
  writeFileSync(join(out,'iris-like.json'), JSON.stringify(irisLike(), null, 2))
  console.log('Datasets générés:', out)
}

main()

