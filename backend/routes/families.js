const express = require('express');
const router = express.Router();
const Family = require('../models/Family');
const User = require('../models/User');
const { authenticateToken } = require('../middleware/auth');
const { convertToBaseUnit, convertFromBaseUnit, canConvertUnits, getUnitCategory, convertWithDensity } = require('../utils/unitConverter');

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

// Get current active family for the authenticated user
router.get('/current', authenticateToken, async (req, res) => {
  try {
    const userId = req.user.id;
    console.log('Fetching families for user:', userId);

    // find the last family visited by the user
    if (req.user.lastFamilyVisited) {
      const family = await Family.findById(req.user.lastFamilyVisited);
      if (family) {
        return res.json(family);
      }
    }
    
    // Else, find families where the user is a member and return the first one
    // also update the user's lastFamilyVisited field
    const families = await Family.find({
      'members.user': userId
    }).populate('creatorId', 'name email');

    if (families.length > 0) {
      // update the user's lastFamilyVisited field
      await User.findByIdAndUpdate(userId, { lastFamilyVisited: families[0]._id });
      res.json(families[0]);
    } else {
      res.json(null);
    }
  } catch (error) {
    console.error('Error fetching user families:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Create a new family
router.post('/', authenticateToken, async (req, res) => {
  try {
    const { name, relation } = req.body;
    const userId = req.user.id;

    console.log('Creating family with name:', name, 'for user:', userId);

    // Validate input
    if (!name || name.trim().length === 0) {
      console.log('Validation failed: Family name is required');
      return res.status(400).json({ message: 'Family name is required' });
    }
    if (!relation || relation.trim().length === 0) {
      return res.status(400).json({ message: 'Relation is required' });
    }

    // Check if family for user already exists
    const existingFamily = await Family.findOne({ name: name.trim(), 'members.user': userId });
    if (existingFamily) {
      console.log('Validation failed: Family name already exists');
      return res.status(400).json({ message: 'You are already a member of a family with this name' });
    }

    // Verify user exists
    const user = await User.findById(userId);
    if (!user) {
      console.log('Validation failed: User not found');
      return res.status(404).json({ message: 'User not found' });
    }

    console.log('Creating new family...');

    // Generate a random 6 character join code
    const joinCode = Math.random().toString(36).substring(2, 8);
    while (await Family.findOne({ joinCode: joinCode })) {
      joinCode = Math.random().toString(36).substring(2, 8);
    }
    
    // Create new family
    const newFamily = new Family({
      name: name.trim(),
      creatorId: userId,
      members: [{
        user: userId,
        permissions: 'admin',
        relation: relation.trim()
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
    const { familyCode, relation } = req.body;
    const userId = req.user.id;

    console.log('Joining family with code:', familyCode, 'for user:', userId);

    // Validate input
    if (!familyCode) {
      return res.status(400).json({ message: 'Family code is required' });
    }
    if (!relation || relation.trim().length === 0) {
      return res.status(400).json({ message: 'Relation is required' });
    }

    // Find family by ID (treating familyCode as family ID for now)
    const family = await Family.findOne({ joinCode: familyCode });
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
      relation: relation.trim()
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

// Get all recipes for a family
router.get('/:id/recipes', authenticateToken, async (req, res) => {
  try {
    const { id } = req.params;
    const userId = req.user.id;
    const family = await Family.findById(id).populate('recipes');
    if (!family) return res.status(404).json({ message: 'Family not found' });
    const isMember = family.members.some(m => m.user.toString() === userId);
    if (!isMember) return res.status(403).json({ message: 'Access denied' });
    res.json(family.recipes);
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
});

// Add a recipe to a family
router.post('/:id/recipes', authenticateToken, async (req, res) => {
  try {
    const { id } = req.params;
    const userId = req.user.id;
    const { recipeId } = req.body;
    const family = await Family.findById(id);
    if (!family) return res.status(404).json({ message: 'Family not found' });
    const isMember = family.members.some(m => m.user.toString() === userId);
    if (!isMember) return res.status(403).json({ message: 'Access denied' });
    if (!family.recipes.includes(recipeId)) family.recipes.push(recipeId);
    await family.save();
    res.json({ message: 'Recipe added to family' });
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
});

// Get all ingredients for a family
router.get('/:id/ingredients', authenticateToken, async (req, res) => {
  try {
    const { id } = req.params;
    const userId = req.user.id;
    const family = await Family.findById(id).populate('ingredients.ingredient');
    if (!family) return res.status(404).json({ message: 'Family not found' });
    const isMember = family.members.some(m => m.user.toString() === userId);
    if (!isMember) return res.status(403).json({ message: 'Access denied' });
    res.json(family.ingredients);
  } catch (error) {
    console.error('Error fetching ingredients:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Add an ingredient to a family
router.post('/:id/ingredients', authenticateToken, async (req, res) => {
  try {
    const { id } = req.params;
    const userId = req.user.id;
    const { ingredient, amount, unit } = req.body;
    const family = await Family.findById(id);
    if (!family) return res.status(404).json({ message: 'Family not found' });
    const isMember = family.members.some(m => m.user.toString() === userId);
    if (!isMember) return res.status(403).json({ message: 'Access denied' });
    family.ingredients.push({ ingredient, amount, unit });
    await family.save();
    res.json({ message: 'Ingredient added to family' });
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
});

// Get scheduled recipes for a family
router.get('/:id/scheduledRecipes', authenticateToken, async (req, res) => {
  try {
    const { id } = req.params;
    const userId = req.user.id;
    const family = await Family.findById(id).populate('scheduledRecipes.recipe');
    if (!family) return res.status(404).json({ message: 'Family not found' });
    const isMember = family.members.some(m => m.user.toString() === userId);
    if (!isMember) return res.status(403).json({ message: 'Access denied' });
    res.json(family.scheduledRecipes);
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
});

// Add a scheduled recipe to a family
router.post('/:id/scheduledRecipes', authenticateToken, async (req, res) => {
  try {
    const { id } = req.params;
    const userId = req.user.id;
    const { recipe, weekday, meal } = req.body;
    const family = await Family.findById(id);
    if (!family) return res.status(404).json({ message: 'Family not found' });
    const isMember = family.members.some(m => m.user.toString() === userId);
    if (!isMember) return res.status(403).json({ message: 'Access denied' });
    family.scheduledRecipes.push({ recipe, weekday, meal });
    await family.save();
    res.json({ message: 'Recipe scheduled' });
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
});

// Get missing ingredients for scheduled recipes (grocery list)
router.get('/:id/grocery-list', authenticateToken, async (req, res) => {
  try {
    const { id } = req.params;
    const userId = req.user.id;
    const family = await Family.findById(id)
      .populate('ingredients.ingredient')
      .populate({
        path: 'scheduledRecipes.recipe',
        populate: { path: 'ingredients.ingredient' }
      });
    if (!family) return res.status(404).json({ message: 'Family not found' });
    const isMember = family.members.some(m => m.user.toString() === userId);
    if (!isMember) return res.status(403).json({ message: 'Access denied' });
    // Calculate missing ingredients with proper unit conversion
    const pantry = {};
    const pantryUnits = {};
    
    // Convert all pantry ingredients to base units and store by ingredient ID
    family.ingredients.forEach(item => {
      const ingredientId = item.ingredient._id.toString();
      const ingredientName = item.ingredient.name;
      let baseAmount;
      
      // Try standard conversion first
      baseAmount = convertToBaseUnit(item.amount, item.unit);
      
      if (!pantry[ingredientId]) {
        pantry[ingredientId] = 0;
        pantryUnits[ingredientId] = item.unit; // Store original unit for reference
      }
      pantry[ingredientId] += baseAmount;
    });
    
    // Calculate total needed ingredients from scheduled recipes
    const needed = {};
    const neededUnits = {};
    
    family.scheduledRecipes.forEach(sched => {
      if (sched.recipe && sched.recipe.ingredients) {
        sched.recipe.ingredients.forEach(ri => {
          const ingredientId = ri.ingredient._id.toString();
          const ingredientName = ri.ingredient.name;
          let baseAmount;
          
          // Try standard conversion first
          baseAmount = convertToBaseUnit(ri.amount, ri.unit);
          
          if (!needed[ingredientId]) {
            needed[ingredientId] = 0;
            neededUnits[ingredientId] = ri.unit; // Store original unit for reference
          }
          needed[ingredientId] += baseAmount;
        });
      }
    });
    
    // Calculate missing ingredients
    const missing = [];
    Object.keys(needed).forEach(ingredientId => {
      const pantryBaseAmount = pantry[ingredientId] || 0;
      const neededBaseAmount = needed[ingredientId];
      
      if (neededBaseAmount > pantryBaseAmount) {
        const missingBaseAmount = neededBaseAmount - pantryBaseAmount;
        
        // Find the ingredient object
        let ingredientObj = null;
        
        // First try to find in family pantry
        const pantryItem = family.ingredients.find(i => i.ingredient._id.toString() === ingredientId);
        if (pantryItem) {
          ingredientObj = pantryItem.ingredient;
        } else {
          // If not in pantry, find in scheduled recipes
          for (const sched of family.scheduledRecipes) {
            if (sched.recipe && sched.recipe.ingredients) {
              const recipeIngredient = sched.recipe.ingredients.find(ri => 
                ri.ingredient._id.toString() === ingredientId
              );
              if (recipeIngredient) {
                ingredientObj = recipeIngredient.ingredient;
                break;
              }
            }
          }
        }
        
                 if (ingredientObj) {
           // Convert missing amount back to the original unit used in recipes
           const targetUnit = neededUnits[ingredientId];
           const missingAmount = convertFromBaseUnit(missingBaseAmount, targetUnit);
          
          missing.push({
            ingredient: ingredientObj,
            amount: Math.ceil(missingAmount * 100) / 100, // Round to 2 decimal places
            unit: targetUnit
          });
        }
      }
    });
    res.json(missing);
  } catch (error) {
    console.error('Error fetching grocery list:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router; 