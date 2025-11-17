import type { NextApiRequest, NextApiResponse } from 'next'

export default function handler(req: NextApiRequest, res: NextApiResponse) {
  res.setHeader('Cache-Control', 'no-store')
  if (req.method !== 'POST') return res.status(405).end()
  const { notes } = req.body || {}
  if (typeof notes !== 'object') return res.status(400).json({ ok:false, error:'invalid_payload' })
  res.setHeader('Content-Type', 'application/json')
  return res.status(200).send(JSON.stringify(notes, null, 2))
}

