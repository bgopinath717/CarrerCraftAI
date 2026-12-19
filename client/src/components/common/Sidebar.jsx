import React from 'react';
import { NavLink, useNavigate, useLocation } from 'react-router-dom';
import {
  LayoutDashboard,
  User,
  FileText,
  FileSearch,
  Globe,
  MailCheck,
  TrendingUp,
  Compass,
  FolderArchive,
  Settings,
  LogOut,
  X,
  Target
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';

export const Sidebar = ({ isOpen, onClose }) => {
  const { logout, user } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const workspaceItems = [
    { name: 'Dashboard', path: '/dashboard', icon: LayoutDashboard },
    { name: 'My Profile', path: '/profile', icon: User },
    { name: 'Resume Builder', path: '/resumes/builder', icon: FileText },
    { name: 'ATS Analyzer', path: '/ats-checker', icon: FileSearch },
    { name: 'Cover Letter', path: '/cover-letter', icon: MailCheck },
    { name: 'Portfolio Builder', path: '/portfolio', icon: Globe },
    { name: 'Saved Documents', path: '/documents', icon: FolderArchive }
  ];

  const careerItems = [
    { name: 'Job Match', path: '/job-match', icon: Target },
    { name: 'Career Guidance', path: '/career-recommendation', icon: Compass },
    { name: 'Skill Gap Analysis', path: '/skill-gap', icon: TrendingUp },
    { name: 'Settings', path: '/settings', icon: Settings }
  ];

  const handleLogout = async () => {
    await logout();
    navigate('/');
  };

  const renderGroup = (label, items, isFirst = false) => (
    <div style={{ marginTop: isFirst ? 0 : '24px' }}>
      <div
        style={{
          fontSize: '12px',
          fontWeight: 500,
          color: 'var(--text-muted)',
          padding: '0 12px',
          marginBottom: '8px'
        }}
      >
        {label}
      </div>
      <div style={{ display: 'flex', flexDirection: 'column', gap: '2px' }}>
        {items.map((item) => {
          const Icon = item.icon;
          const isActive = location.pathname === item.path;
          return (
            <NavLink
              key={item.path}
              to={item.path}
              onClick={onClose}
              className={`sidebar-nav-link ${isActive ? 'active' : ''}`}
              style={{
                position: 'relative',
                display: 'flex',
                alignItems: 'center',
                gap: '10px',
                height: '36px',
                padding: '0 12px',
                borderRadius: 'var(--radius-md)',
                fontSize: '14px',
                fontWeight: isActive ? 500 : 400,
                color: isActive ? 'var(--text-primary)' : 'var(--text-secondary)',
                backgroundColor: isActive ? 'var(--bg-surface-subtle)' : 'transparent',
                transition: 'background-color var(--transition-fast), color var(--transition-fast)',
                textDecoration: 'none',
                whiteSpace: 'nowrap'
              }}
            >
              {isActive && (
                <span
                  aria-hidden="true"
                  style={{
                    position: 'absolute',
                    left: 0,
                    top: '8px',
                    bottom: '8px',
                    width: '2px',
                    borderRadius: '2px',
                    backgroundColor: 'var(--color-primary)'
                  }}
                />
              )}
              <span
                style={{
                  width: '18px',
                  height: '18px',
                  display: 'inline-flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  flexShrink: 0,
                  color: isActive ? 'var(--color-primary)' : 'var(--text-muted)'
                }}
              >
                <Icon size={16} strokeWidth={1.5} />
              </span>
              <span style={{ overflow: 'hidden', textOverflow: 'ellipsis' }}>{item.name}</span>
            </NavLink>
          );
        })}
      </div>
    </div>
  );

  return (
    <>
      {isOpen && (
        <div
          onClick={onClose}
          style={{
            position: 'fixed',
            inset: 0,
            backgroundColor: 'rgba(17, 24, 39, 0.36)',
            zIndex: 40
          }}
          className="lg:hidden"
        />
      )}

      <aside
        style={{
          width: '248px',
          height: '100vh',
          position: 'fixed',
          top: 0,
          left: 0,
          backgroundColor: 'var(--bg-surface)',
          borderRight: '1px solid var(--border-color)',
          display: 'flex',
          flexDirection: 'column',
          zIndex: 50,
          transition: 'transform var(--transition-normal)',
          transform: isOpen ? 'translateX(0)' : undefined
        }}
        className={`sidebar-container ${isOpen ? 'sidebar-open' : 'sidebar-closed'}`}
      >
        {/* Brand Header */}
        <div
          style={{
            height: '60px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            padding: '0 16px',
            borderBottom: '1px solid var(--border-color)',
            flexShrink: 0
          }}
        >
          <NavLink to="/" style={{ display: 'flex', alignItems: 'center', gap: '8px', textDecoration: 'none' }}>
            <img
              src="/logo.png"
              alt="CareerCraft AI"
              style={{
                width: '28px',
                height: '28px',
                borderRadius: 'var(--radius-sm)',
                objectFit: 'contain'
              }}
            />
            <span style={{ fontSize: '16px', fontWeight: 600, color: 'var(--color-dark-blue)', lineHeight: 1 }}>
              CareerCraft AI
            </span>
          </NavLink>
          {onClose && (
            <button
              onClick={onClose}
              className="btn-ghost lg:hidden"
              aria-label="Close sidebar"
              style={{
                padding: '6px',
                border: 'none',
                borderRadius: 'var(--radius-sm)',
                cursor: 'pointer',
                display: 'inline-flex',
                alignItems: 'center'
              }}
            >
              <X size={18} strokeWidth={1.5} />
            </button>
          )}
        </div>

        {/* Navigation Groups */}
        <nav style={{ flex: 1, overflowY: 'auto', padding: '16px 12px' }} aria-label="Workspace Navigation">
          {renderGroup('Workspace', workspaceItems, true)}
          {renderGroup('Career', careerItems)}
        </nav>

        {/* User Footer — avatar and name only (no job role sub-label) */}
        <div
          style={{
            padding: '12px 16px',
            borderTop: '1px solid var(--border-color)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: '8px',
            flexShrink: 0
          }}
        >
          <NavLink
            to="/profile"
            onClick={onClose}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '10px',
              overflow: 'hidden',
              textDecoration: 'none',
              minWidth: 0
            }}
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
                fontSize: '13px',
                flexShrink: 0
              }}
            >
              {user?.name ? user.name.charAt(0).toUpperCase() : 'U'}
            </div>
            <div
              style={{
                fontSize: '14px',
                fontWeight: 500,
                whiteSpace: 'nowrap',
                overflow: 'hidden',
                textOverflow: 'ellipsis',
                color: 'var(--text-primary)'
              }}
            >
              {user?.name || 'User'}
            </div>
          </NavLink>
          <button
            onClick={handleLogout}
            className="btn-ghost"
            style={{
              width: '32px',
              height: '32px',
              padding: 0,
              border: 'none',
              borderRadius: 'var(--radius-md)',
              cursor: 'pointer',
              color: 'var(--text-muted)',
              display: 'inline-flex',
              alignItems: 'center',
              justifyContent: 'center',
              flexShrink: 0
            }}
            title="Log out"
            aria-label="Log out"
          >
            <LogOut size={16} strokeWidth={1.5} />
          </button>
        </div>
      </aside>

      <style>{`
        .sidebar-nav-link:not(.active):hover {
          background-color: var(--bg-main) !important;
          color: var(--text-primary) !important;
        }
        @media (max-width: 1023px) {
          .sidebar-closed {
            transform: translateX(-100%);
          }
        }
        @media (min-width: 1024px) {
          .sidebar-container {
            transform: translateX(0) !important;
          }
        }
      `}</style>
    </>
  );
};

export default Sidebar;
