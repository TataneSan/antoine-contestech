import fs from 'node:fs/promises'

export const metadata = {
  title: 'Déploiement Vercel — LearnCS',
  description: 'Guide succinct de déploiement sur Vercel.',
  alternates: { canonical: '/docs/vercel-deploy' },
}

export default async function DeployDocPage() {
  let text = ''
  try {
    text = await fs.readFile(process.cwd() + '/docs/vercel-deploy.md', 'utf8')
  } catch {
    text = '# Déploiement Vercel\n\nLe guide de déploiement est indisponible pour le moment.'
  }
  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-semibold">Déploiement Vercel</h1>
      <article className="prose max-w-none dark:prose-invert">
        <pre className="whitespace-pre-wrap">{text}</pre>
      </article>
    </div>
  )
}

