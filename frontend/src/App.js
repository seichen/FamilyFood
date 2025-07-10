import React, { useEffect, useState } from 'react';
import { BrowserRouter as Router, Route, Routes, Link } from 'react-router-dom';
import { GoogleOAuthProvider } from '@react-oauth/google';
import SignupPage from './components/SignupPage'; // Adjust path if needed
import LoginPage from './components/LoginPage';
import ProtectedRoute from './components/ProtectedRoute';
import { AuthProvider, useAuth } from './context/AuthContext';

// Placeholder for your Google Client ID for the frontend
const GOOGLE_CLIENT_ID_FRONTEND = process.env.REACT_APP_GOOGLE_CLIENT_ID || "YOUR_FRONTEND_GOOGLE_CLIENT_ID_HERE";

// Simple Home component to display existing content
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


function AppContent() {
  if (!GOOGLE_CLIENT_ID_FRONTEND || GOOGLE_CLIENT_ID_FRONTEND === "YOUR_FRONTEND_GOOGLE_CLIENT_ID_HERE") {
    console.warn("Google Client ID for frontend is not configured. Google Sign-In will not work. Please set REACT_APP_GOOGLE_CLIENT_ID in your .env file.");
  }

  return (
    <GoogleOAuthProvider clientId={GOOGLE_CLIENT_ID_FRONTEND}>
      <Router>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route 
            path="/login" 
            element={
              <ProtectedRoute>
                <LoginPage />
              </ProtectedRoute>
            } 
          />
          <Route 
            path="/signup" 
            element={
              <ProtectedRoute>
                <SignupPage />
              </ProtectedRoute>
            } 
          />
          {/* Add other routes here */}
        </Routes>
      </Router>
    </GoogleOAuthProvider>
  );
}

function App() {
  return (
    <AuthProvider>
      <AppContent />
    </AuthProvider>
  );
}

export default App;