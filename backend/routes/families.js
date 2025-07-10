const express = require('express');
const router = express.Router();
const Family = require('../models/Family');
const User = require('../models/User');
const { authenticateToken } = require('../middleware/auth');

// Get all families for the authenticated user
router.get('/user', authenticateToken, async (req, res) => {
  try {
    const userId = req.user.id;
    console.log('Fetching families for user:', userId);
    
    // Find families where the user is a member
    const families = await Family.find({
      'members.user': userId
    }).populate('creatorId', 'name email');

    console.log('Found families:', families.length);
    res.json(families);
  } catch (error) {
    console.error('Error fetching user families:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Create a new family
router.post('/', authenticateToken, async (req, res) => {
  try {
    const { name } = req.body;
    const userId = req.user.id;

    console.log('Creating family with name:', name, 'for user:', userId);

    // Validate input
    if (!name || name.trim().length === 0) {
      console.log('Validation failed: Family name is required');
      return res.status(400).json({ message: 'Family name is required' });
    }

    // Check if family name already exists
    const existingFamily = await Family.findOne({ name: name.trim() });
    if (existingFamily) {
      console.log('Validation failed: Family name already exists');
      return res.status(400).json({ message: 'A family with this name already exists' });
    }

    // Verify user exists
    const user = await User.findById(userId);
    if (!user) {
      console.log('Validation failed: User not found');
      return res.status(404).json({ message: 'User not found' });
    }

    console.log('Creating new family...');
    
    // Create new family
    const newFamily = new Family({
      name: name.trim(),
      creatorId: userId,
      members: [{
        user: userId,
        permissions: 'admin',
        relation: 'Creator'
      }]
    });

    console.log('Saving family...');
    await newFamily.save();
    console.log('Family saved successfully with ID:', newFamily._id);

    // Populate creator info before sending response
    await newFamily.populate('creatorId', 'name email');

    res.status(201).json(newFamily);
  } catch (error) {
    console.error('Error creating family:', error);
    console.error('Error details:', {
      name: error.name,
      message: error.message,
      stack: error.stack
    });
    res.status(500).json({ message: 'Server error', details: error.message });
  }
});

// Join a family using family code (for now, we'll use family ID as code)
router.post('/join', authenticateToken, async (req, res) => {
  try {
    const { familyCode } = req.body;
    const userId = req.user.id;

    console.log('Joining family with code:', familyCode, 'for user:', userId);

    // Validate input
    if (!familyCode) {
      return res.status(400).json({ message: 'Family code is required' });
    }

    // Find family by ID (treating familyCode as family ID for now)
    const family = await Family.findById(familyCode);
    if (!family) {
      return res.status(404).json({ message: 'Family not found' });
    }

    // Check if user is already a member
    const isAlreadyMember = family.members.some(member => 
      member.user.toString() === userId
    );

    if (isAlreadyMember) {
      return res.status(400).json({ message: 'You are already a member of this family' });
    }

    // Add user to family members
    family.members.push({
      user: userId,
      permissions: 'viewer',
      relation: 'Member'
    });

    await family.save();

    // Populate creator info before sending response
    await family.populate('creatorId', 'name email');

    res.json(family);
  } catch (error) {
    console.error('Error joining family:', error);
    if (error.name === 'CastError') {
      return res.status(400).json({ message: 'Invalid family code' });
    }
    res.status(500).json({ message: 'Server error' });
  }
});

// Get a specific family by ID
router.get('/:id', authenticateToken, async (req, res) => {
  try {
    const { id } = req.params;
    const userId = req.user.id;

    const family = await Family.findById(id).populate('creatorId', 'name email');

    if (!family) {
      return res.status(404).json({ message: 'Family not found' });
    }

    // Check if user is a member of this family
    const isMember = family.members.some(member => 
      member.user.toString() === userId
    );

    if (!isMember) {
      return res.status(403).json({ message: 'Access denied' });
    }

    res.json(family);
  } catch (error) {
    console.error('Error fetching family:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router; 