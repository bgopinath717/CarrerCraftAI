import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Menu, Search } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';

export const Topbar = ({ onOpenSidebar }) => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [searchQuery, setSearchQuery] = useState('');

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    const q = searchQuery.trim();
    if (q) {
      navigate(`/documents?q=${encodeURIComponent(q)}`);
    } else {
      navigate('/documents');
    }
  };

  return (
    <header
      style={{
        height: '60px',
        backgroundColor: 'var(--bg-surface)',
        borderBottom: '1px solid var(--border-color)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        padding: '0 24px',
        gap: '16px',
        position: 'sticky',
        top: 0,
        zIndex: 30
      }}
    >
      {/* Left: Mobile Toggle & Working Workspace Search */}
      <div style={{ display: 'flex', alignItems: 'center', gap: '12px', flex: 1, maxWidth: '360px' }}>
        <button
          onClick={onOpenSidebar}
          className="btn-ghost lg:hidden"
          aria-label="Open navigation menu"
          style={{
            width: '36px',
            height: '36px',
            padding: 0,
            borderRadius: 'var(--radius-md)',
            border: '1px solid var(--border-color)',
            cursor: 'pointer',
            display: 'inline-flex',
            alignItems: 'center',
            justifyContent: 'center',
            flexShrink: 0
          }}
        >
          <Menu size={18} strokeWidth={1.5} />
        </button>

        <form onSubmit={handleSearchSubmit} style={{ position: 'relative', width: '100%', display: 'flex', alignItems: 'center' }}>
          <Search
            size={16}
            strokeWidth={1.5}
            color="var(--text-muted)"
            style={{ position: 'absolute', left: '12px', pointerEvents: 'none' }}
          />
          <input
            type="search"
            placeholder="Search"
            aria-label="Search workspace documents"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="input-field"
            style={{
              height: '36px',
              paddingLeft: '36px',
              paddingRight: '12px',
              fontSize: '14px',
              backgroundColor: 'var(--bg-main)',
              borderColor: 'var(--border-color)',
              borderRadius: 'var(--radius-md)'
            }}
          />
        </form>
      </div>

      {/* Right: User avatar link */}
      <div style={{ display: 'flex', alignItems: 'center', gap: '12px', flexShrink: 0 }}>
        <Link
          to="/profile"
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: '8px',
            textDecoration: 'none',
            padding: '4px 8px 4px 4px',
            borderRadius: 'var(--radius-md)',
            transition: 'background-color var(--transition-fast)'
          }}
          aria-label="Open profile"
        >
          <div
            style={{
              width: '32px',
              height: '32px',
              borderRadius: '50%',
              backgroundColor: 'var(--color-dark-blue)',
              color: '#FFFFFF',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontWeight: 500,
              fontSize: '13px'
            }}
          >
            {user?.name ? user.name.charAt(0).toUpperCase() : 'U'}
          </div>
          <span
            className="hide-mobile"
            style={{ fontSize: '14px', fontWeight: 500, color: 'var(--text-primary)' }}
          >
            {user?.name || 'Account'}
          </span>
        </Link>
      </div>
    </header>
  );
};

export default Topbar;
