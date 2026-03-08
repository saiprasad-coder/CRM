import { Routes, Route, Navigate } from 'react-router-dom';
import { useAppContext } from './context/AppContext';
import AppShell from './components/Layout/AppShell';

// Pages
import Login from './pages/Login';
import TrustDashboard from './pages/TrustDashboard';
import PipelineDashboard from './pages/PipelineDashboard';
import ForecastDashboard from './pages/ForecastDashboard';
import ChurnDashboard from './pages/ChurnDashboard';
import Reports from './pages/Reports';

const ProtectedRoute = ({ children }) => {
  const { user, loadingAuth } = useAppContext();
  if (loadingAuth) return <div style={{ height: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>Loading CRM Intelligence Engine...</div>;
  if (!user) return <Navigate to="/login" replace />;
  return children;
};

// Redirect logged-in users away from login
const AuthRoute = ({ children }) => {
  const { user, loadingAuth } = useAppContext();
  if (loadingAuth) return null;
  if (user) return <Navigate to="/dashboard/trust" replace />;
  return children;
};

function App() {
  return (
    <Routes>
      <Route path="/login" element={
        <AuthRoute><Login /></AuthRoute>
      } />

      <Route path="/dashboard" element={
        <ProtectedRoute><AppShell /></ProtectedRoute>
      }>
        <Route path="trust" element={<TrustDashboard />} />
        <Route path="pipeline" element={<PipelineDashboard />} />
        <Route path="forecast" element={<ForecastDashboard />} />
        <Route path="churn" element={<ChurnDashboard />} />
        <Route path="reports" element={<Reports />} />
      </Route>

      {/* Redirect root to trust dashboard if logged in, otherwise login */}
      <Route path="/" element={<Navigate to="/dashboard/trust" replace />} />
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}

export default App;
