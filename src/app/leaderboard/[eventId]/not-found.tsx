export default function NotFound() {
  return (
    <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', background: 'var(--color-primary)', color: 'var(--color-text-primary)', fontFamily: 'var(--font-family)', gap: '12px' }}>
      <span style={{ fontSize: '48px' }}>🔍</span>
      <h1 style={{ fontSize: '20px', fontWeight: 700 }}>Event not found</h1>
      <p style={{ fontSize: '16px', color: 'var(--color-text-secondary)' }}>Check the link and try again.</p>
    </div>
  )
}
