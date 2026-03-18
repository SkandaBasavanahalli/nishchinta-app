import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { useApp } from './context/useApp';
import { Navbar } from './components/Navbar';
import { Login } from './pages/Login';
import { SignUp } from './pages/SignUp';
import { OTP } from './pages/OTP';
import { Onboarding } from './pages/Onboarding';
import { LinkAccounts } from './pages/LinkAccounts';
import { Dashboard } from './pages/Dashboard';
import { GSTBreakdown } from './pages/GSTBreakdown';
import { PFBreakdown } from './pages/PFBreakdown';
import { PCBBreakdown } from './pages/PCBBreakdown';
import { FilingConfirmation } from './pages/FilingConfirmation';
import { Notifications } from './pages/Notifications';
import { AuditLog } from './pages/AuditLog';
import { GSTBreakdownOverdue } from './pages/GSTBreakdownOverdue';
import { TDSBreakdown } from './pages/TDSBreakdown';

// Layout
const Layout = ({ children }: { children: React.ReactNode }) => {
  return (
    <div className="flex flex-col min-h-screen">
      <Navbar />
      <main className="flex-1">
        {children}
      </main>
      <footer className="text-center py-6 text-xs text-muted">
        Nishchinta · Compliance you can finally read. · 🇮🇳 India-only data storage · DPDP 2023 compliant · © 2026 Nishchinta
      </footer>
    </div>
  );
};

// Protected Route wrapper — defined outside App to avoid re-creation on every render
const ProtectedRoute = ({ children }: { children: React.ReactNode }) => {
  const { state } = useApp();
  if (!state.isLoggedIn) {
    return <Navigate to="/login" replace />;
  }
  return <>{children}</>;
};

function App() {
  const { state } = useApp();

  return (
    <Router>
      <Layout>
        <Routes>
          <Route path="/login" element={<Login />} />
          <Route path="/signup" element={<SignUp />} />
          <Route path="/otp" element={<OTP />} />
          
          {/* Onboarding (after login, before linking accounts) */}
          <Route path="/onboarding" element={<ProtectedRoute><Onboarding /></ProtectedRoute>} />
          
          {/* Protected Routes */}
          <Route path="/link-accounts" element={<ProtectedRoute><LinkAccounts /></ProtectedRoute>} />
          <Route path="/dashboard" element={<ProtectedRoute><Dashboard /></ProtectedRoute>} />
          <Route path="/gst-breakdown" element={<ProtectedRoute><GSTBreakdown /></ProtectedRoute>} />
          <Route path="/pf-breakdown" element={<ProtectedRoute><PFBreakdown /></ProtectedRoute>} />
          <Route path="/pcb-breakdown" element={<ProtectedRoute><PCBBreakdown /></ProtectedRoute>} />
          <Route path="/tds-breakdown" element={<ProtectedRoute><TDSBreakdown /></ProtectedRoute>} />
          <Route path="/gst-breakdown-overdue" element={<ProtectedRoute><GSTBreakdownOverdue /></ProtectedRoute>} />
          <Route path="/filing-confirmation" element={<ProtectedRoute><FilingConfirmation /></ProtectedRoute>} />
          <Route path="/notifications" element={<ProtectedRoute><Notifications /></ProtectedRoute>} />
          <Route path="/audit-log" element={<ProtectedRoute><AuditLog /></ProtectedRoute>} />
          
          {/* Default redirect */}
          <Route path="*" element={<Navigate to={state.isLoggedIn ? "/dashboard" : "/login"} replace />} />
        </Routes>
      </Layout>
    </Router>
  );
}

export default App;
