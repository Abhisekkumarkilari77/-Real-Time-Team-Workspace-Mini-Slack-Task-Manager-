import { useEffect } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { useAuthStore } from './store/authStore';
import Login from './pages/Login';
import Workspace from './pages/Workspace';
import LandingPage from './pages/LandingPage';

const ProtectedRoute = ({ children }) => {
  const { isAuthenticated, loading } = useAuthStore();
  
  if (loading) return <div className="h-screen bg-gray-50 flex items-center justify-center text-gray-500">Loading Profile...</div>;
  if (!isAuthenticated) return <Navigate to="/auth" />;
  
  return children;
};

function App() {
  const { checkAuth } = useAuthStore();

  useEffect(() => {
    // Attempt re-auth automatically on refresh
    checkAuth();
  }, [checkAuth]);

  return (
    <BrowserRouter>
      <Routes>
        {/* Public Landing Page */}
        <Route path="/" element={<LandingPage />} />
        
        {/* Auth Route */}
        <Route path="/auth" element={<Login />} />
        
        {/* Protected Dashboard/Workspace */}
        <Route 
          path="/app/*" 
          element={
            <ProtectedRoute>
              <Workspace />
            </ProtectedRoute>
          } 
        />
      </Routes>
    </BrowserRouter>
  );
}

export default App;
