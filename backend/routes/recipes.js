const express = require('express');
const router = express.Router();
const Recipe = require('../models/Recipe');
const { authenticateToken } = require('../middleware/auth');

// Create a new recipe
router.post('/', authenticateToken, async (req, res) => {
  try {
    const {
      name,
      type,
      ingredients,
      hardware,
      steps,
      forkedFrom,
      isPublic
    } = req.body;

    // Basic validation
    if (!name || !type || !steps || !Array.isArray(steps) || steps.length === 0) {
      return res.status(400).json({ 
        message: "Name, type, and steps are required. Steps must be a non-empty array." 
      });
    }

    // Validate type enum
    const validTypes = ['Breakfast', 'Lunch', 'Dinner', 'Snack', 'Dessert', 'Appetizer', 'Beverage', 'Other'];
    if (!validTypes.includes(type)) {
      return res.status(400).json({ 
        message: `Invalid recipe type. Must be one of: ${validTypes.join(', ')}` 
      });
    }

    // Validate ingredients if provided
    if (ingredients && Array.isArray(ingredients)) {
      for (const ingredient of ingredients) {
        if (!ingredient.ingredient || !ingredient.amount || !ingredient.unit) {
          return res.status(400).json({ 
            message: "Each ingredient must have ingredient (ID), amount, and unit" 
          });
        }
        if (ingredient.amount < 0) {
          return res.status(400).json({ 
            message: "Ingredient amount must be non-negative" 
          });
        }
      }
    }

    // Validate hardware if provided
    if (hardware && Array.isArray(hardware)) {
      for (const item of hardware) {
        if (!item.hardware) {
          return res.status(400).json({ 
            message: "Each hardware item must have hardware (ID)" 
          });
        }
        if (item.amount && item.amount < 0) {
          return res.status(400).json({ 
            message: "Hardware amount must be non-negative" 
          });
        }
      }
    }

    // Create new recipe
    const recipe = new Recipe({
      name,
      type,
      creatorId: req.user.id,
      ingredients: ingredients || [],
      hardware: hardware || [],
      steps,
      forkedFrom: forkedFrom || null,
      isPublic: isPublic || false
    });

    await recipe.save();

    // Populate references for response
    await recipe.populate([
      { path: 'ingredients.ingredient', select: 'name type' },
      { path: 'hardware.hardware', select: 'name type' },
      { path: 'creatorId', select: 'name email' }
    ]);

    res.status(201).json(recipe);
  } catch (err) {
    console.error('Recipe creation error:', err);
    if (err.code === 11000) {
      return res.status(400).json({ message: "Recipe with this name already exists for this user" });
    }
    res.status(500).json({ message: 'Server error creating recipe' });
  }
});

// Get all recipes for the authenticated user
router.get('/', authenticateToken, async (req, res) => {
  try {
    const { page = 1, limit = 10, type, isPublic } = req.query;
    
    const query = { creatorId: req.user.id };
    
    // Add filters if provided
    if (type) {
      query.type = type;
    }
    if (isPublic !== undefined) {
      query.isPublic = isPublic === 'true';
    }

    const recipes = await Recipe.find(query)
      .populate('ingredients.ingredient', 'name type')
      .populate('hardware.hardware', 'name type')
      .sort({ createdAt: -1 })
      .limit(limit * 1)
      .skip((page - 1) * limit);

    const total = await Recipe.countDocuments(query);

    res.json({
      recipes,
      totalPages: Math.ceil(total / limit),
      currentPage: page,
      total
    });
  } catch (err) {
    console.error('Recipe fetch error:', err);
    res.status(500).json({ message: 'Server error fetching recipes' });
  }
});

// Get public recipes (no authentication required)
router.get('/public', async (req, res) => {
  try {
    const { page = 1, limit = 10, type } = req.query;
    
    const query = { isPublic: true };
    
    if (type) {
      query.type = type;
    }

    const recipes = await Recipe.find(query)
      .populate('ingredients.ingredient', 'name type')
      .populate('hardware.hardware', 'name type')
      .sort({ createdAt: -1 })
      .limit(limit * 1)
      .skip((page - 1) * limit);

    const total = await Recipe.countDocuments(query);

    res.json({
      recipes,
      totalPages: Math.ceil(total / limit),
      currentPage: page,
      total
    });
  } catch (err) {
    console.error('Public recipe fetch error:', err);
    res.status(500).json({ message: 'Server error fetching public recipes' });
  }
});

// Get a specific recipe by ID
router.get('/:id', authenticateToken, async (req, res) => {
  try {
    const recipe = await Recipe.findById(req.params.id)
      .populate('ingredients.ingredient', 'name type')
      .populate('hardware.hardware', 'name type')
      .populate('creatorId', 'name email')
      .populate('forkedFrom', 'name creatorId');

    if (!recipe) {
      return res.status(404).json({ message: 'Recipe not found' });
    }

    // Check if user can access this recipe (creator or public)
    if (recipe.creatorId._id.toString() !== req.user.id && !recipe.isPublic) {
      return res.status(403).json({ message: 'Access denied' });
    }

    res.json(recipe);
  } catch (err) {
    console.error('Recipe fetch error:', err);
    if (err.kind === 'ObjectId') {
      return res.status(400).json({ message: 'Invalid recipe ID' });
    }
    res.status(500).json({ message: 'Server error fetching recipe' });
  }
});

// Update a recipe
router.put('/:id', authenticateToken, async (req, res) => {
  try {
    const {
      name,
      type,
      ingredients,
      hardware,
      steps,
      isPublic
    } = req.body;

    // Find the recipe and check ownership
    const recipe = await Recipe.findById(req.params.id);
    if (!recipe) {
      return res.status(404).json({ message: 'Recipe not found' });
    }

    if (recipe.creatorId.toString() !== req.user.id) {
      return res.status(403).json({ message: 'Access denied' });
    }

    // Basic validation
    if (name && !name.trim()) {
      return res.status(400).json({ message: "Recipe name cannot be empty" });
    }

    if (type) {
      const validTypes = ['Breakfast', 'Lunch', 'Dinner', 'Snack', 'Dessert', 'Appetizer', 'Beverage', 'Other'];
      if (!validTypes.includes(type)) {
        return res.status(400).json({ 
          message: `Invalid recipe type. Must be one of: ${validTypes.join(', ')}` 
        });
      }
    }

    if (steps && (!Array.isArray(steps) || steps.length === 0)) {
      return res.status(400).json({ message: "Steps must be a non-empty array" });
    }

    // Validate ingredients if provided
    if (ingredients && Array.isArray(ingredients)) {
      for (const ingredient of ingredients) {
        if (!ingredient.ingredient || !ingredient.amount || !ingredient.unit) {
          return res.status(400).json({ 
            message: "Each ingredient must have ingredient (ID), amount, and unit" 
          });
        }
        if (ingredient.amount < 0) {
          return res.status(400).json({ 
            message: "Ingredient amount must be non-negative" 
          });
        }
      }
    }

    // Validate hardware if provided
    if (hardware && Array.isArray(hardware)) {
      for (const item of hardware) {
        if (!item.hardware) {
          return res.status(400).json({ 
            message: "Each hardware item must have hardware (ID)" 
          });
        }
        if (item.amount && item.amount < 0) {
          return res.status(400).json({ 
            message: "Hardware amount must be non-negative" 
          });
        }
      }
    }

    // Update the recipe
    const updatedRecipe = await Recipe.findByIdAndUpdate(
      req.params.id,
      {
        ...(name && { name }),
        ...(type && { type }),
        ...(ingredients && { ingredients }),
        ...(hardware && { hardware }),
        ...(steps && { steps }),
        ...(isPublic !== undefined && { isPublic })
      },
      { new: true }
    ).populate([
      { path: 'ingredients.ingredient', select: 'name type' },
      { path: 'hardware.hardware', select: 'name type' },
      { path: 'creatorId', select: 'name email' }
    ]);

    res.json(updatedRecipe);
  } catch (err) {
    console.error('Recipe update error:', err);
    if (err.kind === 'ObjectId') {
      return res.status(400).json({ message: 'Invalid recipe ID' });
    }
    res.status(500).json({ message: 'Server error updating recipe' });
  }
});

// Delete a recipe
router.delete('/:id', authenticateToken, async (req, res) => {
  try {
    const recipe = await Recipe.findById(req.params.id);
    if (!recipe) {
      return res.status(404).json({ message: 'Recipe not found' });
    }

    if (recipe.creatorId.toString() !== req.user.id) {
      return res.status(403).json({ message: 'Access denied' });
    }

    await Recipe.findByIdAndDelete(req.params.id);
    res.json({ message: 'Recipe deleted successfully' });
  } catch (err) {
    console.error('Recipe deletion error:', err);
    if (err.kind === 'ObjectId') {
      return res.status(400).json({ message: 'Invalid recipe ID' });
    }
    res.status(500).json({ message: 'Server error deleting recipe' });
  }
});

// Fork a recipe (create a copy)
router.post('/:id/fork', authenticateToken, async (req, res) => {
  try {
    const originalRecipe = await Recipe.findById(req.params.id)
      .populate('ingredients.ingredient', 'name type')
      .populate('hardware.hardware', 'name type');

    if (!originalRecipe) {
      return res.status(404).json({ message: 'Recipe not found' });
    }

    if (!originalRecipe.isPublic && originalRecipe.creatorId.toString() !== req.user.id) {
      return res.status(403).json({ message: 'Access denied' });
    }

    // Create a new recipe based on the original
    const forkedRecipe = new Recipe({
      name: `${originalRecipe.name} (Forked)`,
      type: originalRecipe.type,
      creatorId: req.user.id,
      ingredients: originalRecipe.ingredients,
      hardware: originalRecipe.hardware,
      steps: originalRecipe.steps,
      forkedFrom: originalRecipe._id,
      isPublic: false // Forked recipes are private by default
    });

    await forkedRecipe.save();

    // Populate references for response
    await forkedRecipe.populate([
      { path: 'ingredients.ingredient', select: 'name type' },
      { path: 'hardware.hardware', select: 'name type' },
      { path: 'creatorId', select: 'name email' },
      { path: 'forkedFrom', select: 'name creatorId' }
    ]);

    res.status(201).json(forkedRecipe);
  } catch (err) {
    console.error('Recipe fork error:', err);
    if (err.kind === 'ObjectId') {
      return res.status(400).json({ message: 'Invalid recipe ID' });
    }
    res.status(500).json({ message: 'Server error forking recipe' });
  }
});

module.exports = router;
