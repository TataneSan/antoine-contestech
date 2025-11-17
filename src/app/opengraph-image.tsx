import { ImageResponse } from 'next/og'

export const size = { width: 1200, height: 630 }
export const contentType = 'image/png'

export default function OG() {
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
          <div style={{ fontSize: 64, fontWeight: 800 }}>LearnCS</div>
          <div style={{ fontSize: 32, opacity: 0.95 }}>
            Cours L1→L3 gratuits et interactifs
          </div>
        </div>
      </div>
    ),
    { ...size }
  )
}

