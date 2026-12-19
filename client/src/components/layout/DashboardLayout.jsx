import React, { useState, Component } from 'react';
import { Outlet, Navigate, useLocation } from 'react-router-dom';
import { AlertCircle } from 'lucide-react';
import Sidebar from '../common/Sidebar';
import Topbar from '../common/Topbar';
import Button from '../common/Button';
import { useAuth } from '../../context/AuthContext';
import { LoadingSpinner, Card } from '../common/Card';

class PageErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, message: '' };
  }

  static getDerivedStateFromError(error) {
    return {
      hasError: true,
      message: error?.message || 'Unexpected error while loading this page.'
    };
  }

  componentDidCatch(error) {
    console.error('[Page ErrorBoundary]:', error);
  }

  render() {
    if (this.state.hasError) {
      return (
        <Card style={{ padding: '32px', maxWidth: '560px', margin: '32px auto', textAlign: 'center', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '12px' }}>
          <AlertCircle size={24} strokeWidth={1.5} color="var(--color-danger)" />
          <h2 style={{ fontSize: '18px', fontWeight: 500, color: 'var(--text-primary)', margin: 0 }}>
            Unable to load this section
          </h2>
          <p style={{ fontSize: '14px', color: 'var(--text-secondary)', margin: 0 }}>
            {this.state.message}
          </p>
          <div style={{ display: 'flex', gap: '8px', marginTop: '8px' }}>
            <Button variant="primary" size="sm" onClick={() => this.setState({ hasError: false, message: '' })}>
              Try again
            </Button>
            <Button to="/dashboard" variant="secondary" size="sm">
              Back to dashboard
            </Button>
          </div>
        </Card>
      );
    }
    return this.props.children;
  }
}

export const DashboardLayout = () => {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [sidebarCollapsed, setSidebarCollapsed] = useState(() => {
    try {
      return localStorage.getItem('careercraft_sidebar_collapsed') === 'true';
    } catch {
      return false;
    }
  });
  const { isAuthenticated, loading } = useAuth();
  const location = useLocation();

  const handleToggleCollapse = () => {
    setSidebarCollapsed((prev) => {
      const next = !prev;
      try {
        localStorage.setItem('careercraft_sidebar_collapsed', String(next));
      } catch {
        // ignore storage errors
      }
      return next;
    });
  };

  if (loading) {
    return (
      <div style={{ height: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', backgroundColor: 'var(--bg-main)' }}>
        <LoadingSpinner size="lg" message="Loading workspace" />
      </div>
    );
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  return (
    <div style={{ minHeight: '100vh', display: 'flex', backgroundColor: 'var(--bg-main)' }}>
      <Sidebar
        isOpen={sidebarOpen}
        onClose={() => setSidebarOpen(false)}
        collapsed={sidebarCollapsed}
        onToggleCollapse={handleToggleCollapse}
      />

      <div
        style={{ flex: 1, display: 'flex', flexDirection: 'column', minWidth: 0, marginLeft: 0 }}
        className={`dashboard-main-content ${sidebarCollapsed ? 'sidebar-collapsed' : ''}`}
      >
        <Topbar onOpenSidebar={() => setSidebarOpen(true)} />
        <main style={{ flex: 1, padding: '24px 32px', overflowY: 'auto' }} className="dashboard-main-pad">
          <div style={{ maxWidth: '1440px', margin: '0 auto', width: '100%' }}>
            <PageErrorBoundary key={location.pathname}>
              <Outlet />
            </PageErrorBoundary>
          </div>
        </main>
      </div>

      <style>{`
        @media (min-width: 1024px) {
          .dashboard-main-content {
            margin-left: 248px !important;
          }
          .dashboard-main-content.sidebar-collapsed {
            margin-left: 68px !important;
          }
        }
        @media (max-width: 640px) {
          .dashboard-main-pad {
            padding: 16px !important;
          }
        }
      `}</style>
    </div>
  );
};

export default DashboardLayout;
