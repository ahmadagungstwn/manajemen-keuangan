import React, { Suspense, lazy } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AppProvider } from './contexts/AppContext';
import { useApp } from './contexts/useApp';

// Layouts
import { MainLayout } from './components/layout/MainLayout';

const Login = lazy(() => import('./pages/auth/Login'));
const Register = lazy(() => import('./pages/auth/Register'));
const Dashboard = lazy(() => import('./pages/dashboard/Dashboard'));
const Wallets = lazy(() => import('./pages/wallets/Wallets'));
const Transactions = lazy(() => import('./pages/transactions/Transactions'));
const Categories = lazy(() => import('./pages/categories/Categories'));
const Budgets = lazy(() => import('./pages/budgets/Budgets'));
const Reports = lazy(() => import('./pages/reports/Reports'));
const Settings = lazy(() => import('./pages/settings/Settings'));

const LoadingScreen = () => (
  <div className="flex min-h-screen items-center justify-center bg-zinc-50 dark:bg-zinc-950">
    <div className="h-8 w-8 animate-spin rounded-full border-2 border-[#1f665c] border-t-transparent" />
  </div>
);

// Auth Guard Component
const ProtectedRoute: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { user, loading, connectionError } = useApp();

  if (loading) {
    return <LoadingScreen />;
  }
  
  if (!user) {
    if (connectionError) {
      return (
        <div className="flex min-h-screen items-center justify-center bg-zinc-50 p-6 dark:bg-zinc-950">
          <div className="max-w-sm rounded-2xl border border-rose-100 bg-white p-6 text-center shadow-sm dark:border-rose-950/40 dark:bg-zinc-900">
            <p className="m-0 text-sm font-bold text-rose-600 dark:text-rose-400">{connectionError}</p>
            <p className="mt-2 text-xs text-zinc-500 dark:text-zinc-400">
              Jalankan backend lalu refresh halaman ini.
            </p>
          </div>
        </div>
      );
    }

    return <Navigate to="/login" replace />;
  }
  
  return <>{children}</>;
};

// Route wrapper for public auth pages (redirects to home if already logged in)
const PublicAuthRoute: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { user, loading } = useApp();

  if (loading) {
    return <LoadingScreen />;
  }
  
  if (user) {
    return <Navigate to="/" replace />;
  }
  
  return <>{children}</>;
};

function AppContent() {
  return (
    <BrowserRouter>
      <Suspense fallback={<LoadingScreen />}>
        <Routes>
          {/* Public / Auth routes */}
          <Route
            path="/login"
            element={
              <PublicAuthRoute>
                <Login />
              </PublicAuthRoute>
            }
          />
          <Route
            path="/register"
            element={
              <PublicAuthRoute>
                <Register />
              </PublicAuthRoute>
            }
          />

          {/* Protected Dashboard and Management routes */}
          <Route
            path="/"
            element={
              <ProtectedRoute>
                <MainLayout />
              </ProtectedRoute>
            }
          >
            <Route index element={<Dashboard />} />
            <Route path="wallets" element={<Wallets />} />
            <Route path="transactions" element={<Transactions />} />
            <Route path="categories" element={<Categories />} />
            <Route path="budgets" element={<Budgets />} />
            <Route path="reports" element={<Reports />} />
            <Route path="settings" element={<Settings />} />
          </Route>

          {/* Fallback route */}
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </Suspense>
    </BrowserRouter>
  );
}

export function App() {
  return (
    <AppProvider>
      <AppContent />
    </AppProvider>
  );
}

export default App;
