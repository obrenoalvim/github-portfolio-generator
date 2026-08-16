import { ImageResponse } from 'next/og';

export const alt = 'GitHub Portfolio Generator — Crie seu portfólio em segundos';
export const size = { width: 1200, height: 630 };
export const contentType = 'image/png';

export default function OpengraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: '100%',
          height: '100%',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          background: '#0b0e14',
          backgroundImage:
            'radial-gradient(circle at 50% 0%, rgba(34,197,94,0.18), transparent 60%)',
          padding: 60,
        }}
      >
        <div
          style={{
            display: 'flex',
            flexDirection: 'column',
            width: 1000,
            borderRadius: 16,
            border: '1px solid #232833',
            background: '#10141c',
            overflow: 'hidden',
          }}
        >
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: 10,
              padding: '20px 28px',
              borderBottom: '1px solid #232833',
              background: 'rgba(255,255,255,0.03)',
            }}
          >
            <div style={{ display: 'flex', width: 16, height: 16, borderRadius: 999, background: '#ff5f56' }} />
            <div style={{ display: 'flex', width: 16, height: 16, borderRadius: 999, background: '#ffbd2e' }} />
            <div style={{ display: 'flex', width: 16, height: 16, borderRadius: 999, background: '#27c93f' }} />
            <div style={{ display: 'flex', marginLeft: 10, color: '#8a93a6', fontSize: 22 }}>
              portfolio.sh
            </div>
          </div>
          <div
            style={{
              display: 'flex',
              flexDirection: 'column',
              padding: '52px 60px 60px',
              gap: 20,
            }}
          >
            <div style={{ display: 'flex', color: '#22c55e', fontSize: 28 }}>
              {'$ npx github-portfolio-generator'}
            </div>
            <div
              style={{
                display: 'flex',
                color: '#f5f7fa',
                fontSize: 58,
                fontWeight: 800,
                lineHeight: 1.1,
              }}
            >
              GitHub Portfolio Generator
            </div>
            <div style={{ display: 'flex', color: '#9aa3b4', fontSize: 30 }}>
              Seu perfil GitHub, compilado em portfólio.
            </div>
          </div>
        </div>
      </div>
    ),
    { ...size }
  );
}
