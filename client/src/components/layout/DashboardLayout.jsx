import React, { useState } from 'react';
import { Outlet, Navigate } from 'react-router-dom';
import Sidebar from '../common/Sidebar';
import Topbar from '../common/Topbar';
import { useAuth } from '../../context/AuthContext';
import { LoadingSpinner } from '../common/Card';

export const DashboardLayout = () => {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const { isAuthenticated, loading } = useAuth();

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
      <Sidebar isOpen={sidebarOpen} onClose={() => setSidebarOpen(false)} />

      <div style={{ flex: 1, display: 'flex', flexDirection: 'column', minWidth: 0, marginLeft: 0 }} className="dashboard-main-content">
        <Topbar onOpenSidebar={() => setSidebarOpen(true)} />
        <main style={{ flex: 1, padding: '24px 32px', overflowY: 'auto' }} className="dashboard-main-pad">
          <div style={{ maxWidth: '1440px', margin: '0 auto', width: '100%' }}>
            <Outlet />
          </div>
        </main>
      </div>

      <style>{`
        @media (min-width: 1024px) {
          .dashboard-main-content {
            margin-left: 248px !important;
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
