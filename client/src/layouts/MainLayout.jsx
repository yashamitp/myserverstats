import React, { useState, useEffect } from 'react';
import { Outlet, useLocation, Navigate } from 'react-router-dom';
import Sidebar from '../components/Sidebar';
import Navbar from '../components/Navbar';
import { useAuth } from '../contexts/AuthContext';
import { api } from '../services/api';

export default function MainLayout() {
  const { isAuthenticated, loading } = useAuth();
  const location = useLocation();
  const [serverCount, setServerCount] = useState(0);
  const [alertCount, setAlertCount] = useState(0);
  const [isMobileSidebarOpen, setIsMobileSidebarOpen] = useState(false);

  // Close mobile sidebar automatically whenever user navigates
  useEffect(() => {
    setIsMobileSidebarOpen(false);
  }, [location.pathname]);

  useEffect(() => {
    if (isAuthenticated) {
      api.getServers().then((res) => {
        setServerCount(res?.data?.length || 0);
      }).catch(() => {});

      api.getAlerts('active').then((res) => {
        setAlertCount(res?.data?.length || 0);
      }).catch(() => {});
    }
  }, [isAuthenticated, location.pathname]);

  if (loading) {
    return (
      <div className="min-h-screen bg-canvas flex items-center justify-center">
        <div className="w-6 h-6 border-2 border-signal border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  if (!isAuthenticated) {
    return <Navigate to="/auth" replace state={{ from: location }} />;
  }

  // Derive title from pathname
  const path = location.pathname;
  let title = 'Infrastructure Overview';
  if (path.startsWith('/servers/new')) title = 'Connect Remote Server';
  else if (path.startsWith('/servers/')) title = 'Server Telemetry';
  else if (path === '/servers') title = 'Managed Servers';
  else if (path === '/alerts') title = 'Alerts & Incidents';
  else if (path === '/ai-assistant') title = 'AI Diagnostics';
  else if (path === '/audit') title = 'Security Audit Log';
  else if (path === '/settings') title = 'Settings';

  return (
    <div className="flex h-screen overflow-hidden bg-canvas text-fg">
      <Sidebar
        serverCount={serverCount}
        alertCount={alertCount}
        isOpen={isMobileSidebarOpen}
        onClose={() => setIsMobileSidebarOpen(false)}
      />
      <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
        <Navbar
          title={title}
          onToggleMobileSidebar={() => setIsMobileSidebarOpen((prev) => !prev)}
        />
        <main className="flex-1 overflow-y-auto px-4 py-5 sm:px-6 sm:py-6 lg:px-8 lg:py-7">
          <div className="max-w-7xl mx-auto">
            <Outlet context={{ setServerCount, setAlertCount }} />
          </div>
        </main>
      </div>
    </div>
  );
}
