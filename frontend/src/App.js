import React, { useEffect, useState } from 'react';
import { BrowserRouter as Router, Route, Routes, Link } from 'react-router-dom';
import { GoogleOAuthProvider } from '@react-oauth/google';
import SignupPage from './components/SignupPage'; // Adjust path if needed

// Placeholder for your Google Client ID for the frontend
const GOOGLE_CLIENT_ID_FRONTEND = process.env.REACT_APP_GOOGLE_CLIENT_ID || "YOUR_FRONTEND_GOOGLE_CLIENT_ID_HERE";

// Simple Home component to display existing content
const Home = () => {
  const [message, setMessage] = useState('');

  useEffect(() => {
    fetch('/api')
      .then(res => res.text())
      .then(data => setMessage(data))
      .catch(err => console.error("Error fetching from backend:", err));
  }, []);

  return (
    <div style={{ fontFamily: 'Arial, sans-serif', textAlign: 'center', marginTop: '50px' }}>
      <h1>FamilyFood App</h1>
      <p>Message from Backend: {message}</p>
      <p>Hello from the Frontend!</p>
      <nav>
        <Link to="/signup" style={{ marginRight: '10px' }}>Sign Up</Link>
        {/* Add other navigation links here */}
      </nav>
    </div>
  );
};


function App() {
  if (!GOOGLE_CLIENT_ID_FRONTEND || GOOGLE_CLIENT_ID_FRONTEND === "YOUR_FRONTEND_GOOGLE_CLIENT_ID_HERE") {
    console.warn("Google Client ID for frontend is not configured. Google Sign-In will not work. Please set REACT_APP_GOOGLE_CLIENT_ID in your .env file.");
  }

  return (
    <GoogleOAuthProvider clientId={GOOGLE_CLIENT_ID_FRONTEND}>
      <Router>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/signup" element={<SignupPage />} />
          {/* Add other routes here */}
        </Routes>
      </Router>
    </GoogleOAuthProvider>
  );
}

export default App;