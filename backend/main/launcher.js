require('dotenv').config(); // Load environment variables from .env file
const express = require('express');
const mongoose = require('mongoose'); // For MongoDB connection
const app = express();
const port = process.env.PORT || 8000;

// Middleware to parse JSON bodies
app.use(express.json());

// Basic route for the root path
app.get('/', (req, res) => {
  res.send('Welcome to the FamilyFood Backend!');
});

// Basic route for the API path
app.get('/api', (req, res) => {
  res.send('Hello from the Backend API!');
});

// Import Auth Routes
const authRoutes = require('../routes/auth');
app.use('/api/auth', authRoutes);

// MongoDB Connection
mongoose.connect(process.env.MONGODB_URI)
  .then(() => console.log('MongoDB connected successfully'))
  .catch(err => console.error('MongoDB connection error:', err));

app.listen(port, () => {
  console.log(`Backend server listening at http://localhost:${port}`);
});