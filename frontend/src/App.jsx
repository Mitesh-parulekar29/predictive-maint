import { Navigate, Outlet, Route, Routes, useLocation } from 'react-router-dom';
import { Loader2 } from 'lucide-react';
import { AuthProvider, useAuth } from './context/AuthContext';
import { UnitProvider } from './context/UnitContext';
import { AlertProvider } from './context/AlertContext';
import { AlertToast } from './components/alerts/AlertToast';
import { FloatingAssistant } from './components/assistant/FloatingAssistant';
import { MainLayout } from './components/layout/MainLayout';
import Login from './pages/Login';
import Register from './pages/Register';
import Dashboard from './pages/Dashboard';
import PredictFailure from './pages/PredictFailure';
import MachineHistory from './pages/MachineHistory';
import Reports from './pages/Reports';
import Settings from './pages/Settings';
import Users from './pages/Users';
import NotFound from './pages/NotFound';

const FullPageLoader = () => (
  <div className="flex h-full items-center justify-center" data-testid="auth-loading">
    <Loader2 className="h-6 w-6 animate-spin text-brand-500" aria-label="Loading" />
  </div>
);

const ProtectedRoute = () => {
  const { status } = useAuth();
  const location = useLocation();
  if (status === 'loading') return <FullPageLoader />;
  if (status !== 'authenticated') return <Navigate to="/login" replace state={{ from: location.pathname }} />;
  return (
    <AlertProvider>
      <Outlet />
      <AlertToast />
      <FloatingAssistant />
    </AlertProvider>
  );
};

const PublicOnlyRoute = () => {
  const { status } = useAuth();
  if (status === 'loading') return <FullPageLoader />;
  if (status === 'authenticated') return <Navigate to="/dashboard" replace />;
  return <Outlet />;
};

const AdminRoute = () => {
  const { isAdmin } = useAuth();
  return isAdmin ? <Outlet /> : <Navigate to="/dashboard" replace />;
};

export default function App() {
  return (
    <AuthProvider>
      <UnitProvider>
        <Routes>
          <Route element={<PublicOnlyRoute />}>
            <Route path="/login" element={<Login />} />
            <Route path="/register" element={<Register />} />
          </Route>
          <Route element={<ProtectedRoute />}>
            <Route element={<MainLayout />}>
              <Route path="/dashboard" element={<Dashboard />} />
              <Route path="/predict-failure" element={<PredictFailure />} />
              <Route path="/history" element={<MachineHistory />} />
              <Route path="/reports" element={<Reports />} />
              <Route path="/settings" element={<Settings />} />
              <Route element={<AdminRoute />}>
                <Route path="/users" element={<Users />} />
              </Route>
              <Route path="*" element={<NotFound />} />
            </Route>
          </Route>
          <Route path="/" element={<Navigate to="/dashboard" replace />} />
        </Routes>
      </UnitProvider>
    </AuthProvider>
  );
}
