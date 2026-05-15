import { Routes, Route, Navigate } from 'react-router-dom';
import { useAuth } from './features/auth/context/AuthContext';
import { AppLayout } from './components/layout/AppLayout';

// Pages
import { LandingPage } from './features/landing/pages/LandingPage';
import { LoginPage } from './features/auth/pages/LoginPage';
import { RegisterPage } from './features/auth/pages/RegisterPage';
import { DashboardPage } from './features/polls/pages/DashboardPage';
import { CreatePollPage } from './features/polls/pages/CreatePollPage';
import { PublicPollPage } from './features/polls/pages/PublicPollPage';
import { AnalyticsPage } from './features/analytics/pages/AnalyticsPage';
import { PublishedResultsPage } from './features/analytics/pages/PublishedResultsPage';

const ProtectedRoute = ({ children }: { children: React.ReactNode }) => {
  const { isAuthenticated, isLoading } = useAuth();
  
  if (isLoading) return <div className="h-screen w-full flex items-center justify-center">Loading...</div>;
  
  if (!isAuthenticated) return <Navigate to="/login" replace />;
  
  return <>{children}</>;
};

function App() {
  return (
    <Routes>
      <Route element={<AppLayout />}>
        {/* Public Routes */}
        <Route path="/" element={<LandingPage />} />
        <Route path="/login" element={<LoginPage />} />
        <Route path="/register" element={<RegisterPage />} />
        
        {/* Public Poll Access */}
        <Route path="/p/:slug" element={<PublicPollPage />} />
        <Route path="/results/:slug" element={<PublishedResultsPage />} />

        {/* Protected Routes */}
        <Route path="/dashboard" element={
          <ProtectedRoute>
            <DashboardPage />
          </ProtectedRoute>
        } />
        <Route path="/create" element={
          <ProtectedRoute>
            <CreatePollPage />
          </ProtectedRoute>
        } />
        <Route path="/analytics/:pollId" element={
          <ProtectedRoute>
            <AnalyticsPage />
          </ProtectedRoute>
        } />
      </Route>
    </Routes>
  );
}

export default App;
