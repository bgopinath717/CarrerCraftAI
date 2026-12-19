import React from 'react';
import { Home, Compass } from 'lucide-react';
import Button from '../components/common/Button';

export const NotFoundPage = () => {
  return (
    <div
      style={{
        minHeight: 'calc(100vh - 64px)',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '48px 24px',
        textAlign: 'center',
        backgroundColor: 'var(--bg-main)'
      }}
    >
      <div
        className="mono-num"
        style={{
          fontSize: 'clamp(56px, 10vw, 88px)',
          fontWeight: 500,
          lineHeight: 1,
          letterSpacing: '-0.03em',
          color: 'var(--color-dark-blue)'
        }}
      >
        404
      </div>

      <h1 style={{ fontSize: '28px', fontWeight: 500, marginTop: '16px', marginBottom: '12px', color: 'var(--text-primary)' }}>
        Page not found
      </h1>

      <p style={{ fontSize: '15px', color: 'var(--text-secondary)', maxWidth: '440px', marginBottom: '32px', lineHeight: 1.55 }}>
        The page you requested may have been moved, renamed, or does not exist.
      </p>

      <div style={{ display: 'flex', gap: '12px', flexWrap: 'wrap', justifyContent: 'center' }}>
        <Button to="/dashboard" variant="primary" size="lg" icon={Compass}>
          Back to dashboard
        </Button>
        <Button to="/" variant="secondary" size="lg" icon={Home}>
          Go home
        </Button>
      </div>
    </div>
  );
};

export default NotFoundPage;
