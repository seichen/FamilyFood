const express = require('express');
const router = express.Router();
const User = require('../models/User');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { OAuth2Client } = require('google-auth-library');

// TODO: Move to .env
const GOOGLE_CLIENT_ID = process.env.GOOGLE_CLIENT_ID;
const JWT_SECRET = process.env.JWT_SECRET;

const client = new OAuth2Client(GOOGLE_CLIENT_ID);

// Route for Email/Password Signup
router.post('/signup/email', async (req, res) => {
  const { name, email, password } = req.body;

  // Basic validation
  if (!name || !email || !password) {
    return res.status(400).json({ message: "Name, email, and password are required." });
  }

  if (password.length < 8) {
    return res.status(400).json({ message: "Password must be at least 8 characters long." });
  }

  // Email format validation (simple regex)
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!emailRegex.test(email)) {
    return res.status(400).json({ message: "Invalid email format." });
  }

  try {
    // Check if user already exists
    let user = await User.findOne({ email });
    if (user) {
      return res.status(400).json({ message: "User already exists with this email." });
    }

    // Hash password
    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);

    // Create new user
    user = new User({
      name,
      email,
      password: hashedPassword,
      authenticationMethod: 'local',
    });

    await user.save();

    // Generate JWT
    const payload = {
      user: {
        id: user.id,
        name: user.name,
        email: user.email
      }
    };

    jwt.sign(
      payload,
      JWT_SECRET,
      { expiresIn: '5h' }, // Token expires in 5 hours
      (err, token) => {
        if (err) throw err;
        res.status(201).json({
          token,
          user: { id: user.id, name: user.name, email: user.email }
        });
      }
    );

  } catch (err) {
    console.error(err.message);
    res.status(500).send('Server error');
  }
});

// Route for Google Sign-Up/Login
router.post('/signup/google', async (req, res) => {
  const { idToken } = req.body;

  if (!idToken) {
    return res.status(400).json({ message: "Google ID token is required." });
  }

  try {
    const ticket = await client.verifyIdToken({
      idToken,
      audience: GOOGLE_CLIENT_ID, // Specify the CLIENT_ID of the app that accesses the backend
    });
    const payload = ticket.getPayload();
    const { sub: googleId, email, name, email_verified } = payload;

    if (!email_verified) {
      return res.status(400).json({ message: "Google email not verified." });
    }

    let user = await User.findOne({ googleId });

    if (user) {
      // User found with googleId - this is a login
      // Generate JWT
      const jwtPayload = {
        user: {
          id: user.id,
          name: user.name,
          email: user.email
        }
      };
      jwt.sign(jwtPayload, JWT_SECRET, { expiresIn: '5h' }, (err, token) => {
        if (err) throw err;
        return res.status(200).json({
          token,
          user: { id: user.id, name: user.name, email: user.email }
        });
      });
    } else {
      // No user with googleId, check if email exists (potential account linking or conflict)
      user = await User.findOne({ email });
      if (user) {
        // User with this email exists, but not linked to this Google account
        // For now, we'll treat this as a conflict.
        // A more advanced implementation might offer to link accounts.
        return res.status(400).json({
          message: "An account with this email already exists. Please sign in with your password or a different Google account.",
          errorCode: "EMAIL_EXISTS_LOCAL" // Custom error code for frontend to handle
        });
      }

      // Create new user with Google details
      const newUser = new User({
        googleId,
        email,
        name,
        authenticationMethod: 'google',
        // Password is not set for Google authenticated users
      });

      await newUser.save();

      // Generate JWT for the new user
      const jwtPayload = {
        user: {
          id: newUser.id,
          name: newUser.name,
          email: newUser.email
        }
      };
      jwt.sign(jwtPayload, JWT_SECRET, { expiresIn: '5h' }, (err, token) => {
        if (err) throw err;
        res.status(201).json({
          token,
          user: { id: newUser.id, name: newUser.name, email: newUser.email }
        });
      });
    }
  } catch (error) {
    console.error('Google Sign-In error:', error);
    if (error.message.includes("Invalid token signature") || error.message.includes("Token used too late") || error.message.includes("Wrong recipient")) {
        return res.status(401).json({ message: "Invalid or expired Google token." });
    }
    res.status(500).send('Server error during Google authentication.');
  }
});

// Route for Email/Password Login
router.post('/login/email', async (req, res) => {
  const { email, password } = req.body;

  // Basic validation
  if (!email || !password) {
    return res.status(400).json({ message: "Email and password are required." });
  }

  try {
    // Check if user exists
    const user = await User.findOne({ email });
    if (!user) {
      return res.status(400).json({ message: "Invalid credentials." });
    }

    // Check if user has a password (Google users don't have passwords)
    if (!user.password) {
      return res.status(400).json({ message: "This account was created with Google. Please sign in with Google." });
    }

    // Verify password
    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return res.status(400).json({ message: "Invalid credentials." });
    }

    // Generate JWT
    const payload = {
      user: {
        id: user.id,
        name: user.name,
        email: user.email
      }
    };

    jwt.sign(
      payload,
      JWT_SECRET,
      { expiresIn: '5h' }, // Token expires in 5 hours
      (err, token) => {
        if (err) throw err;
        res.status(200).json({
          token,
          user: { id: user.id, name: user.name, email: user.email }
        });
      }
    );

  } catch (err) {
    console.error(err.message);
    res.status(500).send('Server error');
  }
});

// Route to verify token and get current user
router.get('/me', async (req, res) => {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1];

  if (!token) {
    return res.status(401).json({ message: 'Access token required' });
  }

  try {
    const decoded = jwt.verify(token, JWT_SECRET);
    const user = await User.findById(decoded.user.id).select('-password');
    
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    res.json({ user });
  } catch (error) {
    console.error('Token verification error:', error);
    res.status(403).json({ message: 'Invalid or expired token' });
  }
});

module.exports = router;
