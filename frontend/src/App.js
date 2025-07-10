import React, { useEffect, useState } from 'react';
import { BrowserRouter as Router, Route, Routes, Navigate, Link } from 'react-router-dom';
import { GoogleOAuthProvider } from '@react-oauth/google';
import SignupPage from './components/SignupPage';
import LoginPage from './components/LoginPage';
import ProtectedRoute from './components/ProtectedRoute';
import Dashboard from './components/Dashboard';
import { AuthProvider, useAuth } from './context/AuthContext';
import { FamilyProvider } from './context/FamilyContext';

// Placeholder for your Google Client ID for the frontend
const GOOGLE_CLIENT_ID_FRONTEND = process.env.REACT_APP_GOOGLE_CLIENT_ID || "YOUR_FRONTEND_GOOGLE_CLIENT_ID_HERE";

// Simple Home component to display existing content for non-authenticated users
const Home = () => {
  const [message, setMessage] = useState('');
  const { isAuthenticated, logout } = useAuth();

  useEffect(() => {
    fetch('/api')
      .then(res => res.text())
      .then(data => setMessage(data))
      .catch(err => console.error("Error fetching from backend:", err));
  }, []);

  return (
    <div className="homepage-container">
      <h1 className="homepage-title">FamilyFood App</h1>
      <p className="homepage-description">
        FamilyFood is a web application for managing recipes and kitchen inventory. Easily organize your favorite recipes, track ingredients, and plan your meals efficiently. Perfect for families and food enthusiasts!
      </p>
      <nav className="homepage-nav">
        {!isAuthenticated ? (
          <>
            <Link to="/login" className="homepage-link">Sign In</Link>
            <Link to="/signup" className="homepage-link">Sign Up</Link>
          </>
        ) : (
          <button 
            onClick={logout} 
            className="homepage-logout-btn"
          >
            Logout
          </button>
        )}
      </nav>
    </div>
  );
};

// Main app content with routing
function AppContent() {
  const { isAuthenticated, loading } = useAuth();

  if (!GOOGLE_CLIENT_ID_FRONTEND || GOOGLE_CLIENT_ID_FRONTEND === "YOUR_FRONTEND_GOOGLE_CLIENT_ID_HERE") {
    console.warn("Google Client ID for frontend is not configured. Google Sign-In will not work. Please set REACT_APP_GOOGLE_CLIENT_ID in your .env file.");
  }

  // Show loading while checking authentication
  if (loading) {
    return (
      <div className="loading-container">
        <div className="loading-spinner"></div>
        <p>Loading...</p>
      </div>
    );
  }

  return (
    <GoogleOAuthProvider clientId={GOOGLE_CLIENT_ID_FRONTEND}>
      <Router>
        <Routes>
          {/* Public routes */}
          <Route path="/" element={
            isAuthenticated ? <Navigate to="/dashboard" replace /> : <Home />
          } />
          
          {/* Auth routes - redirect to dashboard if already authenticated */}
          <Route path="/login" element={
            isAuthenticated ? <Navigate to="/dashboard" replace /> : <LoginPage />
          } />
          <Route path="/signup" element={
            isAuthenticated ? <Navigate to="/dashboard" replace /> : <SignupPage />
          } />
          
          {/* Protected dashboard routes */}
          <Route path="/dashboard/*" element={
            <ProtectedRoute>
              <Dashboard />
            </ProtectedRoute>
          } />
          
          {/* Catch all - redirect to home or dashboard */}
          <Route path="*" element={
            <Navigate to={isAuthenticated ? "/dashboard" : "/"} replace />
          } />
        </Routes>
      </Router>
    </GoogleOAuthProvider>
  );
}

function App() {
  return (
    <AuthProvider>
      <FamilyProvider>
        <AppContent />
      </FamilyProvider>
    </AuthProvider>
  );
}

export default App;