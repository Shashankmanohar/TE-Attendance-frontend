import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import Sidebar from './components/Sidebar';

// Pages
import Login from './pages/Login';
import Dashboard from './pages/Dashboard';
import Scanner from './pages/Scanner';
import Students from './pages/Students';
import Staff from './pages/Staff';
import Faculty from './pages/Faculty';
import Attendance from './pages/Attendance';
import Batches from './pages/Batches';
import Settings from './pages/Settings';

// Private Route Guard Component
const PrivateRoute: React.FC<{ children: React.ReactNode; allowedRoles?: string[] }> = ({ children, allowedRoles }) => {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <div className="flex h-screen items-center justify-center bg-slate-50 dark:bg-slate-950 transition-colors">
        <div className="animate-spin rounded-full h-10 w-10 border-t-2 border-b-2 border-brand-600"></div>
      </div>
    );
  }

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  if (allowedRoles && !allowedRoles.includes(user.role)) {
    // If not allowed, send to appropriate dashboard
    return <Navigate to="/dashboard" replace />;
  }

  return <>{children}</>;
};

import { Menu } from 'lucide-react';

// Main Layout Frame Wrapper
const AppLayout: React.FC = () => {
  const { user } = useAuth();
  const [sidebarOpen, setSidebarOpen] = React.useState(false);
  
  return (
    <div className="flex min-h-screen bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 transition-colors duration-300">
      {/* Mobile Top Navigation Header */}
      <header className="lg:hidden fixed top-0 left-0 right-0 h-16 bg-white dark:bg-slate-900 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between px-4 z-20 no-print transition-colors duration-300">
        <button 
          onClick={() => setSidebarOpen(true)} 
          className="p-2 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800/50 rounded-xl transition-all"
          aria-label="Open sidebar"
        >
          <Menu size={22} />
        </button>
        <img src="/TE-logo.webp" alt="Team Excellent Logo" className="h-9 object-contain" />
        <div className="w-9"></div> {/* Spacer to center the logo */}
      </header>

      {/* Backdrop overlay for mobile sidebar */}
      {sidebarOpen && (
        <div 
          className="lg:hidden fixed inset-0 bg-slate-950/40 backdrop-blur-sm z-25 no-print"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      <Sidebar isOpen={sidebarOpen} onClose={() => setSidebarOpen(false)} />
      <main className="flex-1 lg:ml-72 p-4 md:p-8 pt-20 lg:pt-8 min-h-screen overflow-x-hidden print:ml-0 print:p-0">
        <Routes>
          <Route path="/dashboard" element={<Dashboard />} />
          
          <Route path="/scanner" element={
            <PrivateRoute allowedRoles={['super_admin']}>
              <Scanner />
            </PrivateRoute>
          } />

          <Route path="/students" element={
            <PrivateRoute allowedRoles={['super_admin']}>
              <Students />
            </PrivateRoute>
          } />

          <Route path="/faculty" element={
            <PrivateRoute allowedRoles={['super_admin']}>
              <Faculty />
            </PrivateRoute>
          } />

          <Route path="/staff" element={
            <PrivateRoute allowedRoles={['super_admin']}>
              <Staff />
            </PrivateRoute>
          } />

          <Route path="/attendance" element={
            <PrivateRoute allowedRoles={['super_admin']}>
              <Attendance />
            </PrivateRoute>
          } />

          <Route path="/batches" element={
            <PrivateRoute allowedRoles={['super_admin']}>
              <Batches />
            </PrivateRoute>
          } />
          <Route path="/settings" element={
            <PrivateRoute allowedRoles={['super_admin']}>
              <Settings />
            </PrivateRoute>
          } />

          <Route path="*" element={<Navigate to="/dashboard" replace />} />
        </Routes>
      </main>
    </div>
  );
};

const App: React.FC = () => {
  return (
    <BrowserRouter>
      <AuthProvider>
        <Routes>
          <Route path="/login" element={<Login />} />
          <Route 
            path="/*" 
            element={
              <PrivateRoute>
                <AppLayout />
              </PrivateRoute>
            } 
          />
        </Routes>
      </AuthProvider>
    </BrowserRouter>
  );
};

export default App;
