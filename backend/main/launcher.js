require('dotenv').config(); // Load environment variables from .env file
const express = require('express');
const mongoose = require('mongoose'); // For MongoDB connection
const app = express();
const port = process.env.PORT || 8000;

// Middleware to parse JSON bodies
app.use(express.json());

// CORS middleware
app.use((req, res, next) => {
  res.header('Access-Control-Allow-Origin', '*');
  res.header('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, OPTIONS');
  res.header('Access-Control-Allow-Headers', 'Origin, X-Requested-With, Content-Type, Accept, Authorization');
  
  if (req.method === 'OPTIONS') {
    res.sendStatus(200);
  } else {
    next();
  }
});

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

// Import Family Routes
const familyRoutes = require('../routes/families');
app.use('/api/families', familyRoutes);

// Import Recipe Routes
const recipeRoutes = require('../routes/recipes');
app.use('/api/recipes', recipeRoutes);

// Import Ingredient Routes
const ingredientRoutes = require('../routes/ingredients');
app.use('/api/ingredients', ingredientRoutes);

// Import Hardware Routes
const hardwareRoutes = require('../routes/hardware');
app.use('/api/hardware', hardwareRoutes);

// MongoDB Connection
mongoose.connect(process.env.MONGODB_URI)
  .then(() => console.log('MongoDB connected successfully'))
  .catch(err => console.error('MongoDB connection error:', err));

app.listen(port, () => {
  console.log(`Backend server listening at http://localhost:${port}`);
});