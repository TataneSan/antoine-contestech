import type { NextApiRequest, NextApiResponse } from 'next'

export default function handler(req: NextApiRequest, res: NextApiResponse) {
  res.setHeader('Cache-Control', 'no-store')
  if (req.method !== 'POST') return res.status(405).end()
  const { email } = req.body || {}
  if (typeof email !== 'string' || !email.includes('@')) return res.status(400).json({ ok:false, error:'invalid_email' })
  // Minimal, non-sensitive session stub (demo only)
  // Add Secure in production/when behind HTTPS and use stricter SameSite
  const proto = (req.headers['x-forwarded-proto'] || '').toString()
  const isSecure = proto.includes('https') || process.env.NODE_ENV === 'production'
  const flags = [
    'Path=/',
    'HttpOnly',
    'SameSite=Strict',
    'Max-Age=3600',
    isSecure ? 'Secure' : '',
  ].filter(Boolean).join('; ')
  res.setHeader('Set-Cookie', `lcs_ses=${Buffer.from(email).toString('base64')}; ${flags}`)
  return res.status(200).json({ ok: true })
}
