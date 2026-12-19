import React from 'react';

export const Badge = ({
  children,
  variant = 'primary',
  icon: Icon,
  className = ''
}) => {
  return (
    <span className={`badge badge-${variant} ${className}`.trim()}>
      {Icon && <Icon size={12} strokeWidth={1.5} />}
      <span>{children}</span>
    </span>
  );
};

export const ProgressBar = ({
  value = 0,
  max = 100,
  variant = 'primary',
  showLabel = false,
  height = '6px',
  className = ''
}) => {
  const percentage = Math.min(100, Math.max(0, Math.round((value / max) * 100)));

  const getVariantColor = () => {
    switch (variant) {
      case 'success':
        return 'var(--color-success)';
      case 'warning':
        return 'var(--color-warning)';
      case 'danger':
        return 'var(--color-danger)';
      case 'primary':
      default:
        return 'var(--color-primary)';
    }
  };

  return (
    <div className={className} style={{ width: '100%' }}>
      {showLabel && (
        <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '13px', marginBottom: '8px', fontWeight: 500 }}>
          <span style={{ color: 'var(--text-secondary)' }}>Progress</span>
          <span className="mono-num" style={{ color: 'var(--text-primary)' }}>{percentage}%</span>
        </div>
      )}
      <div className="progress-bar-container" style={{ height }}>
        <div
          className="progress-bar-fill"
          style={{
            width: '100%',
            transform: `scaleX(${percentage / 100})`,
            backgroundColor: getVariantColor()
          }}
        />
      </div>
    </div>
  );
};

export default Badge;
