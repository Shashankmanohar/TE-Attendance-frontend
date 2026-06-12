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

// Main Layout Frame Wrapper
const AppLayout: React.FC = () => {
  const { user } = useAuth();
  
  return (
    <div className="flex min-h-screen bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 transition-colors duration-300">
      <Sidebar />
      <main className="flex-1 ml-72 p-8 min-h-screen overflow-x-hidden print:ml-0 print:p-0">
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
