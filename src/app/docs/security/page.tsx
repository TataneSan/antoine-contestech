import fs from 'node:fs/promises'

export const metadata = {
  title: 'Sécurité — LearnCS',
  description: 'Notes de sécurité: en-têtes, CSP et bonnes pratiques.',
  alternates: { canonical: '/docs/security' },
}

export default async function SecurityDocPage() {
  let text = ''
  try {
    text = await fs.readFile(process.cwd() + '/docs/security.md', 'utf8')
  } catch {
    text = '# Sécurité\n\nLe document de sécurité est indisponible pour le moment.'
  }
  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-semibold">Sécurité</h1>
      <article className="prose max-w-none dark:prose-invert">
        <pre className="whitespace-pre-wrap">{text}</pre>
      </article>
    </div>
  )
}

