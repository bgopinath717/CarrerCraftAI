import React from 'react';
import { Link } from 'react-router-dom';

export const Button = ({
  children,
  to,
  href,
  variant = 'primary',
  size = 'md',
  icon: Icon,
  loading = false,
  disabled = false,
  className = '',
  onClick,
  type = 'button',
  ...props
}) => {
  const sizeClasses = {
    sm: 'btn-sm',
    md: '',
    lg: 'btn-lg'
  };

  const combinedClassName = `btn btn-${variant} ${sizeClasses[size] || ''} ${className}`.trim();

  const renderIcon = () => {
    if (loading) {
      return (
        <span
          aria-hidden="true"
          style={{
            display: 'inline-block',
            width: size === 'sm' ? '14px' : '16px',
            height: size === 'sm' ? '14px' : '16px',
            border: '1.5px solid currentColor',
            borderTopColor: 'transparent',
            borderRadius: '50%',
            animation: 'spinSlow 0.8s linear infinite'
          }}
        />
      );
    }
    if (!Icon) return null;
    if (React.isValidElement(Icon)) {
      return Icon;
    }
    return <Icon size={16} strokeWidth={1.5} />;
  };

  const content = (
    <>
      {renderIcon()}
      {children && <span>{children}</span>}
    </>
  );

  if (to && !disabled) {
    return (
      <Link to={to} className={combinedClassName} onClick={onClick} {...props}>
        {content}
      </Link>
    );
  }

  if (href && !disabled) {
    return (
      <a href={href} className={combinedClassName} onClick={onClick} {...props}>
        {content}
      </a>
    );
  }

  return (
    <button
      type={type}
      disabled={disabled || loading}
      onClick={onClick}
      className={combinedClassName}
      {...props}
    >
      {content}
    </button>
  );
};

export default Button;
