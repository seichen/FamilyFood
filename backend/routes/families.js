const express = require('express');
const router = express.Router();
const Family = require('../models/Family');
const User = require('../models/User');
const { authenticateToken } = require('../middleware/auth');
const { convertToBaseUnit, convertFromBaseUnit, canConvertUnits, getUnitCategory, convertWithDensity } = require('../utils/unitConverter');
const Ingredient = require('../models/Ingredient');
const Recipe = require('../models/Recipe');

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
      joinCode: joinCode,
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
    const { recipeId, name, type, steps, ingredients, isPublic } = req.body;
    const family = await Family.findById(id);
    if (!family) return res.status(404).json({ message: 'Family not found' });
    const isMember = family.members.some(m => m.user.toString() === userId);
    if (!isMember) return res.status(403).json({ message: 'Access denied' });

    let newRecipeId = recipeId;
    // If full recipe data is provided, create the recipe
    if (!recipeId && name && type && Array.isArray(steps) && steps.length > 0 && Array.isArray(ingredients) && ingredients.length > 0) {
      const recipe = new Recipe({
        name,
        type,
        creatorId: userId,
        steps,
        ingredients,
        isPublic: !!isPublic
      });
      await recipe.save();
      newRecipeId = recipe._id;
    }

    if (!newRecipeId) return res.status(400).json({ message: 'Missing recipeId or recipe data' });
    if (!family.recipes.includes(newRecipeId)) family.recipes.push(newRecipeId);
    await family.save();
    res.json({ message: 'Recipe added to family', recipeId: newRecipeId });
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

// Delete a scheduled recipe from a family
router.delete('/:id/scheduledRecipes/:recipeId', authenticateToken, async (req, res) => {
  try {
    const { id, recipeId } = req.params;
    const userId = req.user.id;
    const family = await Family.findById(id);
    if (!family) return res.status(404).json({ message: 'Family not found' });
    const isMember = family.members.some(m => m.user.toString() === userId);
    if (!isMember) return res.status(403).json({ message: 'Access denied' });
    
    // Remove the scheduled recipe by filtering out the one with matching recipe ID
    family.scheduledRecipes = family.scheduledRecipes.filter(
      sr => sr.recipe.toString() !== recipeId
    );
    
    await family.save();
    res.json({ message: 'Scheduled recipe removed' });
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
    var stock = {};
    var stockUnits = {};
    for (const ingredient of family.ingredients) {
      const baseAmount = convertToBaseUnit(ingredient.amount, ingredient.unit);
      if (!stock[ingredient.ingredient.id]) {
        stock[ingredient.ingredient.id] = 0;
        stockUnits[ingredient.ingredient.id] = ingredient.unit;
      }
      stock[ingredient.ingredient.id] += baseAmount;
      stockUnits[ingredient.ingredient.id] = ingredient.unit;
    }
    var neededIngredients = {};
    for (const recipe of family.scheduledRecipes) {
      for (const ingredient of recipe.recipe.ingredients) {
        if (!stock[ingredient.ingredient.id]) {
          const baseAmount = convertToBaseUnit(ingredient.amount, ingredient.unit);
          stock[ingredient.ingredient.id] = 0 - baseAmount;
          stockUnits[ingredient.ingredient.id] = ingredient.unit;
        } else if (getUnitCategory(ingredient.unit) === getUnitCategory(stockUnits[ingredient.ingredient.id])) {
          const baseAmount = convertToBaseUnit(ingredient.amount, ingredient.unit);
          stock[ingredient.ingredient.id] -= baseAmount;
        } else {
          // convert the ingredient to the stock unit
          const convertedAmount = convertWithDensity(ingredient.amount, ingredient.unit, stockUnits[ingredient.ingredient.id], ingredient.ingredient.name);
          stock[ingredient.ingredient.id] -= convertedAmount;
        }
        if (stock[ingredient.ingredient.id] <= 0) {
          neededIngredients[ingredient.ingredient.id] = stock[ingredient.ingredient.id] * -1;
        }
      }
    }
    missing = [];
    for (const ingredientId in neededIngredients) {
      missing.push({
        ingredient: await Ingredient.findById(ingredientId),
        amount: neededIngredients[ingredientId],
        unit: stockUnits[ingredientId]
      });
    }
    res.json(missing);
  } catch (error) {
    console.error('Error fetching grocery list:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router; 