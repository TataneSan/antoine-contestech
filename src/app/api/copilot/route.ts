import { NextResponse } from 'next/server'

const DEFAULT_MODEL = 'mistral-large-latest'
const DEFAULT_SYSTEM_PROMPT = `Tu es un assistant pédagogique pour la plateforme LearnCS. Ton nom est Bob.
- Réponds en français clair et concis.
- Mets en valeur les étapes ou recommandations avec des listes lorsque c'est pertinent.
- Si la question porte sur un module du site, contextualise la réponse avec des rappels de concepts clés.
- Si tu ne sais pas, dis-le explicitement.`

export async function POST(req: Request) {
  const apiKey = process.env.MISTRAL_API_KEY
  if (!apiKey) {
    return NextResponse.json({ error: 'MISTRAL_API_KEY non configurée' }, { status: 500 })
  }

  let payload: { question?: string; history?: { role: 'user' | 'assistant'; content: string }[] }
  try {
    payload = await req.json()
  } catch (error) {
    return NextResponse.json({ error: 'Requête JSON invalide' }, { status: 400 })
  }

  const question = payload.question?.trim()
  if (!question) {
    return NextResponse.json({ error: 'Question manquante ' }, { status: 400 })
  }

  const messages = [
    { role: 'system', content: DEFAULT_SYSTEM_PROMPT },
    ...(payload.history ?? []).slice(-6),
    { role: 'user', content: question },
  ]

  try {
    const mistralResponse = await fetch('https://api.mistral.ai/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${apiKey}`,
      },
      body: JSON.stringify({
        model: process.env.MISTRAL_MODEL || DEFAULT_MODEL,
        messages,
        temperature: 0.2,
        top_p: 0.9,
      }),
    })

    if (!mistralResponse.ok) {
      const errText = await mistralResponse.text()
      console.error('Mistral API error', mistralResponse.status, errText)
      return NextResponse.json({ error: 'Erreur Mistral' }, { status: 502 })
    }

    const data = await mistralResponse.json()
    const content = data?.choices?.[0]?.message?.content?.trim()
    if (!content) {
      return NextResponse.json({ error: 'Réponse vide' }, { status: 502 })
    }

    return NextResponse.json({ answer: content })
  } catch (error) {
    console.error('Mistral fetch failure', error)
    return NextResponse.json({ error: 'Impossible de contacter Mistral' }, { status: 502 })
  }
}
