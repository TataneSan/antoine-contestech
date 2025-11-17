import type { NextApiRequest, NextApiResponse } from 'next'

// Serverless stub: validates payload, never executes code
export default function handler(req: NextApiRequest, res: NextApiResponse) {
  res.setHeader('Cache-Control', 'no-store')
  if (req.method !== 'POST') return res.status(405).end()
  const { userId, notes } = req.body || {}
  if (typeof userId !== 'string' || typeof notes !== 'object') return res.status(400).json({ ok:false, error:'invalid_payload' })
  // In serverless environment, we don’t persist; client should use IndexedDB.
  // This endpoint can be wired to an external storage with explicit consent.
  return res.status(200).json({ ok: true, size: JSON.stringify(notes).length })
}

