import React, { useState } from 'react';
import axios from 'axios';
import { GoogleLogin, useGoogleLogin } from '@react-oauth/google';
import { useAuth } from '../context/AuthContext';
import { Link } from 'react-router-dom';

// Basic styling will be added to main.css, this is for structure and logic
const SignupPage = () => {
  const { login } = useAuth();
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
  });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const { name, email, password } = formData;

  const onChange = (e) =>
    setFormData({ ...formData, [e.target.name]: e.target.value });

  const handleEmailSignup = async (e) => {
    e.preventDefault();
    setError('');
    if (password.length < 8) {
      setError('Password must be at least 8 characters long.');
      return;
    }
    setLoading(true);
    try {
      const res = await axios.post('/api/auth/signup/email', { name, email, password });
      console.log('Signup successful:', res.data);
      // Handle successful signup by storing token and user data
      login(res.data.user, res.data.token);
    } catch (err) {
      console.error('Signup error:', err.response ? err.response.data : err.message);
      setError(err.response && err.response.data.message ? err.response.data.message : 'Signup failed. Please try again.');
    }
    setLoading(false);
  };

  const handleGoogleSuccess = async (credentialResponse) => {
    setLoading(true);
    setError('');
    console.log('Google credentialResponse:', credentialResponse);
    // We need to send the id_token (JWT) to the backend.
    // If credentialResponse directly contains id_token, use it.
    // If it's an authorization code, you might need an extra step or configure useGoogleLogin for 'id_token'
    // For this example, assuming credentialResponse.credential is the ID token
    // The @react-oauth/google library's GoogleLogin component provides the credential (ID token) directly.

    if (!credentialResponse.credential) {
        console.error('Google login failed: No credential returned');
        setError('Google login failed. No credential returned.');
        setLoading(false);
        return;
    }

    try {
      const res = await axios.post('/api/auth/signup/google', { idToken: credentialResponse.credential });
      console.log('Google Signup successful:', res.data);
      // Handle successful signup by storing token and user data
      login(res.data.user, res.data.token);
    } catch (err) {
      console.error('Google Signup error:', err.response ? err.response.data : err.message);
      setError(err.response && err.response.data.message ? err.response.data.message : 'Google signup failed. Please try again.');
    }
    setLoading(false);
  };

  const handleGoogleError = (errorResponse) => {
    console.error('Google login error:', errorResponse);
    setError('Google signup failed. Please try again.');
  };

  // Alternative: useGoogleLogin hook for more control
  // const login = useGoogleLogin({
  //   onSuccess: tokenResponse => handleGoogleSuccess(tokenResponse), // This gives an access_token, not id_token directly
  //   onError: handleGoogleError,
  //   // flow: 'auth-code', // to get an auth code to exchange for tokens on backend
  // });

  return (
    <div className="signup-container">
      <div>
        <h2>Create Account</h2>
        {error && (
          <div className="error-message">
            {error}
          </div>
        )}
        <form onSubmit={handleEmailSignup} className="signup-form">
          <div className="form-group">
            <label htmlFor="name">Full Name</label>
            <input
              type="text"
              name="name"
              id="name"
              value={name}
              onChange={onChange}
              required
              disabled={loading}
            />
          </div>
          <div className="form-group">
            <label htmlFor="email">Email Address</label>
            <input
              type="email"
              name="email"
              id="email"
              value={email}
              onChange={onChange}
              required
              disabled={loading}
            />
          </div>
          <div className="form-group">
            <label htmlFor="password">Password</label>
            <input
              type="password"
              name="password"
              id="password"
              value={password}
              onChange={onChange}
              minLength="8"
              required
              disabled={loading}
            />
          </div>
          <button
            type="submit"
            className="btn-primary w-full"
            disabled={loading}
          >
            {loading ? 'Signing up...' : 'Sign Up with Email'}
          </button>
        </form>
        <div className="sso-divider">
          <span>OR</span>
        </div>
        <div className="google-signup-button-container">
          <GoogleLogin
            onSuccess={handleGoogleSuccess}
            onError={handleGoogleError}
            useOneTap
            width="300px"
          />
        </div>
        <div className="mt-4 text-center">
          <p>
            Already have an account?{' '}
            <Link to="/login" className="link-primary">
              Sign in here
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
};

export default SignupPage;
