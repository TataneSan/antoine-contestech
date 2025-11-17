import { ImageResponse } from 'next/og'

export const size = { width: 1200, height: 600 }
export const contentType = 'image/png'

export default function TwitterImage() {
  const gradient = 'linear-gradient(135deg, #60a5fa, #8b5cf6)'
  return new ImageResponse(
    (
      <div
        style={{
          width: '100%',
          height: '100%',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          background: gradient,
        }}
      >
        <div
          style={{
            display: 'flex',
            flexDirection: 'column',
            gap: 16,
            width: '100%',
            padding: 80,
            color: 'white',
          }}
        >
          <div style={{ fontSize: 56, fontWeight: 800 }}>LearnCS</div>
          <div style={{ fontSize: 28, opacity: 0.95 }}>
            Explications L1→L3 claires et progressives, sans évaluation automatique.
          </div>
        </div>
      </div>
    ),
    { ...size }
  )
}

