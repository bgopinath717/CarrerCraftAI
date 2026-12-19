import React, { useState, useEffect } from 'react';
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
  Target,
  ChevronLeft,
  ChevronRight
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';

export const Sidebar = ({ isOpen, onClose, collapsed = false, onToggleCollapse }) => {
  const { logout, user } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [tooltip, setTooltip] = useState(null);
  const [isMobile, setIsMobile] = useState(() =>
    typeof window !== 'undefined' ? window.innerWidth < 1024 : false
  );

  useEffect(() => {
    const mq = window.matchMedia('(max-width: 1023px)');
    const onChange = (e) => setIsMobile(e.matches);
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);

  const isCollapsed = collapsed && !isMobile;

  const primaryItems = [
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
    { name: 'Skill Gap Analysis', path: '/skill-gap', icon: TrendingUp }
  ];

  const bottomItems = [
    { name: 'Settings', path: '/settings', icon: Settings }
  ];

  const handleLogout = async () => {
    setTooltip(null);
    await logout();
    navigate('/');
  };

  const showTooltip = (e, label) => {
    if (!isCollapsed) return;
    const rect = e.currentTarget.getBoundingClientRect();
    setTooltip({
      label,
      top: rect.top + rect.height / 2,
      left: rect.right + 12
    });
  };

  const hideTooltip = () => setTooltip(null);

  const renderNavItem = (item) => {
    const Icon = item.icon;
    const isActive = location.pathname === item.path;
    return (
      <NavLink
        key={item.path}
        to={item.path}
        onClick={() => {
          hideTooltip();
          if (onClose) onClose();
        }}
        onMouseEnter={(e) => showTooltip(e, item.name)}
        onMouseLeave={hideTooltip}
        onFocus={(e) => showTooltip(e, item.name)}
        onBlur={hideTooltip}
        aria-label={item.name}
        className={`cc-sidebar-link ${isActive ? 'active' : ''}`}
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: isCollapsed ? 'center' : 'flex-start',
          gap: isCollapsed ? 0 : '12px',
          height: '40px',
          padding: isCollapsed ? 0 : '0 12px',
          width: isCollapsed ? '40px' : '100%',
          margin: isCollapsed ? '0 auto' : 0,
          borderRadius: 'var(--radius-md)',
          fontSize: '14px',
          fontWeight: isActive ? 500 : 400,
          color: isActive ? 'var(--color-dark-blue)' : 'var(--text-primary)',
          backgroundColor: isActive ? 'var(--color-primary-soft)' : 'transparent',
          transition: 'background-color var(--transition-fast), color var(--transition-fast)',
          textDecoration: 'none',
          whiteSpace: 'nowrap',
          flexShrink: 0
        }}
      >
        <span
          style={{
            width: '18px',
            height: '18px',
            display: 'inline-flex',
            alignItems: 'center',
            justifyContent: 'center',
            flexShrink: 0,
            color: isActive ? 'var(--color-primary)' : 'var(--text-secondary)'
          }}
        >
          <Icon size={18} strokeWidth={1.5} />
        </span>
        {!isCollapsed && (
          <span className="cc-sidebar-label" style={{ overflow: 'hidden', textOverflow: 'ellipsis' }}>
            {item.name}
          </span>
        )}
      </NavLink>
    );
  };

  return (
    <>
      {/* Mobile Backdrop */}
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

      {/* Sidebar Rail / Drawer */}
      <aside
        className={`sidebar-container ${isOpen ? 'sidebar-open' : 'sidebar-closed'} ${isCollapsed ? 'sidebar-is-collapsed' : ''}`}
        style={{
          width: isCollapsed ? '68px' : '248px',
          height: '100vh',
          position: 'fixed',
          top: 0,
          left: 0,
          backgroundColor: 'var(--bg-surface)',
          borderRight: '1px solid var(--border-color)',
          display: 'flex',
          flexDirection: 'column',
          zIndex: 50,
          transition: 'transform 200ms cubic-bezier(0.22, 1, 0.36, 1)'
        }}
      >
        {/* Top Workspace Header Card (matches reference #1) */}
        <div
          style={{
            padding: isCollapsed ? '12px 10px' : '12px 12px 8px',
            flexShrink: 0,
            position: 'relative'
          }}
        >
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: isCollapsed ? 'center' : 'space-between',
              gap: '8px',
              height: '44px',
              padding: isCollapsed ? '0' : '0 8px',
              backgroundColor: 'var(--bg-surface-subtle)',
              borderRadius: 'var(--radius-md)',
              border: '1px solid var(--border-color)'
            }}
          >
            <NavLink
              to="/"
              onMouseEnter={(e) => showTooltip(e, 'CareerCraft AI')}
              onMouseLeave={hideTooltip}
              onClick={hideTooltip}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '8px',
                textDecoration: 'none',
                minWidth: 0
              }}
            >
              <img
                src="/logo.png"
                alt="CareerCraft AI"
                style={{
                  width: '28px',
                  height: '28px',
                  borderRadius: 'var(--radius-sm)',
                  objectFit: 'contain',
                  flexShrink: 0
                }}
              />
              {!isCollapsed && (
                <span
                  className="cc-sidebar-label"
                  style={{
                    fontSize: '14px',
                    fontWeight: 600,
                    color: 'var(--color-dark-blue)',
                    whiteSpace: 'nowrap',
                    overflow: 'hidden',
                    textOverflow: 'ellipsis'
                  }}
                >
                  CareerCraft AI
                </span>
              )}
            </NavLink>

            {onClose && (
              <button
                onClick={onClose}
                className="btn-ghost lg:hidden"
                aria-label="Close sidebar"
                style={{
                  width: '28px',
                  height: '28px',
                  padding: 0,
                  border: 'none',
                  borderRadius: 'var(--radius-sm)',
                  cursor: 'pointer',
                  display: 'inline-flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  color: 'var(--text-secondary)',
                  flexShrink: 0
                }}
              >
                <X size={16} strokeWidth={1.5} />
              </button>
            )}
          </div>

          {/* Desktop Collapse / Expand Toggle Handle */}
          {onToggleCollapse && (
            <button
              type="button"
              onClick={() => {
                hideTooltip();
                onToggleCollapse();
              }}
              className="sidebar-collapse-btn"
              aria-label={isCollapsed ? 'Expand sidebar' : 'Collapse sidebar'}
              title={isCollapsed ? 'Expand sidebar' : 'Collapse sidebar'}
              style={{
                position: 'absolute',
                top: '22px',
                right: '-12px',
                width: '24px',
                height: '24px',
                borderRadius: '50%',
                backgroundColor: 'var(--bg-surface)',
                border: '1px solid var(--border-strong)',
                color: 'var(--text-secondary)',
                display: 'none',
                alignItems: 'center',
                justifyContent: 'center',
                cursor: 'pointer',
                boxShadow: 'var(--shadow-sm)',
                zIndex: 55
              }}
            >
              {isCollapsed ? (
                <ChevronRight size={14} strokeWidth={1.5} />
              ) : (
                <ChevronLeft size={14} strokeWidth={1.5} />
              )}
            </button>
          )}
        </div>

        {/* Navigation Groups */}
        <nav
          aria-label="Workspace Navigation"
          style={{
            flex: 1,
            overflowY: 'auto',
            overflowX: 'hidden',
            padding: isCollapsed ? '8px 10px' : '12px 12px',
            display: 'flex',
            flexDirection: 'column'
          }}
        >
          {/* Main Workspace items */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
            {primaryItems.map(renderNavItem)}
          </div>

          {/* Career Group */}
          <div
            style={{
              marginTop: '16px',
              paddingTop: '16px',
              borderTop: '1px solid var(--border-subtle)',
              display: 'flex',
              flexDirection: 'column',
              gap: '4px'
            }}
          >
            {careerItems.map(renderNavItem)}
          </div>

          {/* Bottom Utility Group pushed down (matches reference #1/#3 spacing) */}
          <div
            style={{
              marginTop: 'auto',
              paddingTop: '16px',
              display: 'flex',
              flexDirection: 'column',
              gap: '4px'
            }}
          >
            {bottomItems.map(renderNavItem)}
            <button
              type="button"
              onClick={handleLogout}
              onMouseEnter={(e) => showTooltip(e, 'Log out')}
              onMouseLeave={hideTooltip}
              onFocus={(e) => showTooltip(e, 'Log out')}
              onBlur={hideTooltip}
              aria-label="Log out"
              className="cc-sidebar-link"
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: isCollapsed ? 'center' : 'flex-start',
                gap: isCollapsed ? 0 : '12px',
                height: '40px',
                padding: isCollapsed ? 0 : '0 12px',
                width: isCollapsed ? '40px' : '100%',
                margin: isCollapsed ? '0 auto' : 0,
                borderRadius: 'var(--radius-md)',
                fontSize: '14px',
                fontWeight: 400,
                color: 'var(--text-secondary)',
                backgroundColor: 'transparent',
                border: 'none',
                cursor: 'pointer',
                transition: 'background-color var(--transition-fast), color var(--transition-fast)',
                whiteSpace: 'nowrap'
              }}
            >
              <span
                style={{
                  width: '18px',
                  height: '18px',
                  display: 'inline-flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  flexShrink: 0
                }}
              >
                <LogOut size={18} strokeWidth={1.5} />
              </span>
              {!isCollapsed && <span className="cc-sidebar-label">Log out</span>}
            </button>
          </div>
        </nav>

        {/* Bottom User Profile Footer (matches reference #2: avatar + name + email, no job role!) */}
        <div
          style={{
            padding: isCollapsed ? '12px 10px' : '12px 16px',
            borderTop: '1px solid var(--border-color)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: isCollapsed ? 'center' : 'flex-start',
            flexShrink: 0
          }}
        >
          <NavLink
            to="/profile"
            onClick={() => {
              hideTooltip();
              if (onClose) onClose();
            }}
            onMouseEnter={(e) => showTooltip(e, user?.name || 'Profile')}
            onMouseLeave={hideTooltip}
            onFocus={(e) => showTooltip(e, user?.name || 'Profile')}
            onBlur={hideTooltip}
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: isCollapsed ? 'center' : 'flex-start',
              gap: isCollapsed ? 0 : '12px',
              textDecoration: 'none',
              minWidth: 0,
              width: '100%'
            }}
          >
            <div
              style={{
                width: '36px',
                height: '36px',
                borderRadius: '50%',
                backgroundColor: 'var(--color-dark-blue)',
                color: '#FFFFFF',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontWeight: 500,
                fontSize: '14px',
                flexShrink: 0
              }}
            >
              {user?.name ? user.name.charAt(0).toUpperCase() : 'U'}
            </div>
            {!isCollapsed && (
              <div className="cc-sidebar-label" style={{ minWidth: 0, overflow: 'hidden' }}>
                <div
                  style={{
                    fontSize: '14px',
                    fontWeight: 500,
                    color: 'var(--text-primary)',
                    whiteSpace: 'nowrap',
                    overflow: 'hidden',
                    textOverflow: 'ellipsis',
                    lineHeight: 1.3
                  }}
                >
                  {user?.name || 'User'}
                </div>
                {user?.email && (
                  <div
                    style={{
                      fontSize: '12px',
                      color: 'var(--text-muted)',
                      whiteSpace: 'nowrap',
                      overflow: 'hidden',
                      textOverflow: 'ellipsis',
                      lineHeight: 1.3
                    }}
                  >
                    {user.email}
                  </div>
                )}
              </div>
            )}
          </NavLink>
        </div>
      </aside>

      {/* Floating Tooltip for Collapsed Icon Rail (matches reference #3, never clipped) */}
      {isCollapsed && tooltip && (
        <div
          role="tooltip"
          style={{
            position: 'fixed',
            top: `${tooltip.top}px`,
            left: `${tooltip.left}px`,
            transform: 'translateY(-50%)',
            backgroundColor: '#374151',
            color: '#FFFFFF',
            fontSize: '12px',
            fontWeight: 500,
            padding: '6px 10px',
            borderRadius: 'var(--radius-sm)',
            boxShadow: 'var(--shadow-md)',
            whiteSpace: 'nowrap',
            pointerEvents: 'none',
            zIndex: 100
          }}
        >
          {tooltip.label}
        </div>
      )}

      <style>{`
        .cc-sidebar-link:not(.active):hover {
          background-color: var(--bg-main) !important;
          color: var(--text-primary) !important;
        }
        .sidebar-collapse-btn:hover {
          background-color: var(--bg-main) !important;
          color: var(--text-primary) !important;
        }
        @media (max-width: 1023px) {
          .sidebar-container {
            width: 248px !important;
          }
          .sidebar-closed {
            transform: translateX(-100%);
          }
          .sidebar-collapse-btn {
            display: none !important;
          }
        }
        @media (min-width: 1024px) {
          .sidebar-container {
            transform: translateX(0) !important;
          }
          .sidebar-collapse-btn {
            display: inline-flex !important;
          }
        }
      `}</style>
    </>
  );
};

export default Sidebar;
