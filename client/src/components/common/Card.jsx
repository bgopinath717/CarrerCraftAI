import React from 'react';
import { X } from 'lucide-react';

export const Card = ({
  children,
  className = '',
  elevated = false,
  glass = false,
  interactive = false,
  onClick,
  style = {},
  ...props
}) => {
  const isInteractive = interactive || Boolean(onClick);
  return (
    <div
      onClick={onClick}
      className={`card ${elevated ? 'card-elevated' : ''} ${isInteractive ? 'card-interactive' : ''} ${className}`.trim()}
      style={{ ...style, cursor: onClick ? 'pointer' : undefined }}
      {...props}
    >
      {children}
    </div>
  );
};

export const Modal = ({
  isOpen,
  onClose,
  title,
  children,
  maxWidth = '560px'
}) => {
  if (!isOpen) return null;

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div
        className="modal-content"
        style={{ maxWidth }}
        onClick={(e) => e.stopPropagation()}
      >
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            padding: '16px 24px',
            borderBottom: '1px solid var(--border-color)'
          }}
        >
          <h3 style={{ fontSize: '16px', fontWeight: 500, color: 'var(--text-primary)' }}>{title}</h3>
          <button
            onClick={onClose}
            className="btn-ghost"
            aria-label="Close modal"
            style={{
              padding: '6px',
              borderRadius: 'var(--radius-sm)',
              cursor: 'pointer',
              border: 'none',
              display: 'inline-flex',
              alignItems: 'center',
              justifyContent: 'center'
            }}
          >
            <X size={18} strokeWidth={1.5} />
          </button>
        </div>
        <div style={{ padding: '24px' }}>
          {children}
        </div>
      </div>
    </div>
  );
};

export const LoadingSpinner = ({ size = 'md', message = '' }) => {
  const sizeMap = {
    sm: '20px',
    md: '32px',
    lg: '44px'
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', padding: '32px', gap: '12px' }}>
      <div
        style={{
          width: sizeMap[size] || sizeMap.md,
          height: sizeMap[size] || sizeMap.md,
          border: '2px solid var(--border-color)',
          borderTopColor: 'var(--color-primary)',
          borderRadius: '50%',
          animation: 'spinSlow 0.8s linear infinite'
        }}
      />
      {message && <p style={{ fontSize: '14px', color: 'var(--text-secondary)' }}>{message}</p>}
    </div>
  );
};
