import React, { useState } from 'react';
import axios from 'axios';
import { GoogleLogin } from '@react-oauth/google';
import { useAuth } from '../context/AuthContext';
import { Link } from 'react-router-dom';

const LoginPage = () => {
  const { login } = useAuth();
  const [formData, setFormData] = useState({
    email: '',
    password: '',
  });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const { email, password } = formData;

  const onChange = (e) =>
    setFormData({ ...formData, [e.target.name]: e.target.value });

  const handleEmailLogin = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const res = await axios.post('/api/auth/login/email', { email, password });
      console.log('Login successful:', res.data);
      login(res.data.user, res.data.token);
    } catch (err) {
      console.error('Login error:', err.response ? err.response.data : err.message);
      setError(err.response && err.response.data.message ? err.response.data.message : 'Login failed. Please try again.');
    }
    setLoading(false);
  };

  const handleGoogleSuccess = async (credentialResponse) => {
    setLoading(true);
    setError('');
    
    if (!credentialResponse.credential) {
      console.error('Google login failed: No credential returned');
      setError('Google login failed. No credential returned.');
      setLoading(false);
      return;
    }

    try {
      const res = await axios.post('/api/auth/signup/google', { idToken: credentialResponse.credential });
      console.log('Google Login successful:', res.data);
      login(res.data.user, res.data.token);
    } catch (err) {
      console.error('Google Login error:', err.response ? err.response.data : err.message);
      setError(err.response && err.response.data.message ? err.response.data.message : 'Google login failed. Please try again.');
    }
    setLoading(false);
  };

  const handleGoogleError = (errorResponse) => {
    console.error('Google login error:', errorResponse);
    setError('Google login failed. Please try again.');
  };

  return (
    <div className="signup-container">
      <h2>Sign In</h2>
      {error && <p className="error-message">{error}</p>}
      <form onSubmit={handleEmailLogin}>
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
            required
            disabled={loading}
          />
        </div>
        <button type="submit" className="btn btn-primary" disabled={loading}>
          {loading ? 'Signing in...' : 'Sign In with Email'}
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
      <div className="mt-6 text-center">
        <p className="text-gray-600">
          Don't have an account?{' '}
          <Link to="/signup" className="text-primary hover:underline">
            Sign up here
          </Link>
        </p>
      </div>
    </div>
  );
};

export default LoginPage; 