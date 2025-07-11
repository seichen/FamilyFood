const express = require('express');
const router = express.Router();
const Ingredient = require('../models/Ingredient');
const { authenticateToken } = require('../middleware/auth');

// Create a new ingredient
router.post('/', authenticateToken, async (req, res) => {
  try {
    const { name, type } = req.body;

    // Basic validation
    if (!name || !type) {
      return res.status(400).json({ 
        message: "Name and type are required." 
      });
    }

    // Validate type enum
    const validTypes = ['solid', 'liquid', 'other'];
    if (!validTypes.includes(type)) {
      return res.status(400).json({ 
        message: `Invalid ingredient type. Must be one of: ${validTypes.join(', ')}` 
      });
    }

    // Check if ingredient already exists (case-insensitive)
    const existingIngredient = await Ingredient.findOne({ 
      name: { $regex: new RegExp(`^${name}$`, 'i') } 
    });
    
    if (existingIngredient) {
      return res.status(400).json({ 
        message: "An ingredient with this name already exists." 
      });
    }

    // Create new ingredient
    const ingredient = new Ingredient({
      name: name.toLowerCase().trim(),
      type
    });

    await ingredient.save();
    res.status(201).json(ingredient);
  } catch (err) {
    console.error('Ingredient creation error:', err);
    if (err.code === 11000) {
      return res.status(400).json({ message: "Ingredient with this name already exists" });
    }
    res.status(500).json({ message: 'Server error creating ingredient' });
  }
});

// Get all ingredients with pagination and search
router.get('/', async (req, res) => {
  try {
    const { page = 1, limit = 50, search, type } = req.query;
    
    const query = {};
    
    // Add search filter if provided
    if (search) {
      query.name = { $regex: search, $options: 'i' };
    }
    
    // Add type filter if provided
    if (type) {
      query.type = type;
    }

    const ingredients = await Ingredient.find(query)
      .sort({ name: 1 })
      .limit(limit * 1)
      .skip((page - 1) * limit);

    const total = await Ingredient.countDocuments(query);

    res.json({
      ingredients,
      totalPages: Math.ceil(total / limit),
      currentPage: parseInt(page),
      total
    });
  } catch (err) {
    console.error('Ingredient fetch error:', err);
    res.status(500).json({ message: 'Server error fetching ingredients' });
  }
});

// Get a specific ingredient by ID
router.get('/:id', async (req, res) => {
  try {
    const ingredient = await Ingredient.findById(req.params.id);

    if (!ingredient) {
      return res.status(404).json({ message: 'Ingredient not found' });
    }

    res.json(ingredient);
  } catch (err) {
    console.error('Ingredient fetch error:', err);
    if (err.kind === 'ObjectId') {
      return res.status(400).json({ message: 'Invalid ingredient ID' });
    }
    res.status(500).json({ message: 'Server error fetching ingredient' });
  }
});

// Update an ingredient
router.put('/:id', authenticateToken, async (req, res) => {
  try {
    const { name, type } = req.body;

    // Find the ingredient
    const ingredient = await Ingredient.findById(req.params.id);
    if (!ingredient) {
      return res.status(404).json({ message: 'Ingredient not found' });
    }

    // Basic validation
    if (name && !name.trim()) {
      return res.status(400).json({ message: "Ingredient name cannot be empty" });
    }

    if (type) {
      const validTypes = ['solid', 'liquid', 'other'];
      if (!validTypes.includes(type)) {
        return res.status(400).json({ 
          message: `Invalid ingredient type. Must be one of: ${validTypes.join(', ')}` 
        });
      }
    }

    // Check if new name conflicts with existing ingredient (case-insensitive)
    if (name && name.toLowerCase().trim() !== ingredient.name) {
      const existingIngredient = await Ingredient.findOne({ 
        name: { $regex: new RegExp(`^${name}$`, 'i') },
        _id: { $ne: req.params.id } // Exclude current ingredient
      });
      
      if (existingIngredient) {
        return res.status(400).json({ 
          message: "An ingredient with this name already exists." 
        });
      }
    }

    // Update the ingredient
    const updatedIngredient = await Ingredient.findByIdAndUpdate(
      req.params.id,
      {
        ...(name && { name: name.toLowerCase().trim() }),
        ...(type && { type })
      },
      { new: true }
    );

    res.json(updatedIngredient);
  } catch (err) {
    console.error('Ingredient update error:', err);
    if (err.kind === 'ObjectId') {
      return res.status(400).json({ message: 'Invalid ingredient ID' });
    }
    if (err.code === 11000) {
      return res.status(400).json({ message: "Ingredient with this name already exists" });
    }
    res.status(500).json({ message: 'Server error updating ingredient' });
  }
});

// Delete an ingredient
router.delete('/:id', authenticateToken, async (req, res) => {
  try {
    const ingredient = await Ingredient.findById(req.params.id);
    if (!ingredient) {
      return res.status(404).json({ message: 'Ingredient not found' });
    }

    // TODO: Check if ingredient is used in any recipes before deletion
    // This would require checking the Recipe collection for references
    // For now, we'll allow deletion but this should be implemented later

    await Ingredient.findByIdAndDelete(req.params.id);
    res.json({ message: 'Ingredient deleted successfully' });
  } catch (err) {
    console.error('Ingredient deletion error:', err);
    if (err.kind === 'ObjectId') {
      return res.status(400).json({ message: 'Invalid ingredient ID' });
    }
    res.status(500).json({ message: 'Server error deleting ingredient' });
  }
});

// Bulk create ingredients (for seeding or admin use)
router.post('/bulk', authenticateToken, async (req, res) => {
  try {
    const { ingredients } = req.body;

    if (!Array.isArray(ingredients) || ingredients.length === 0) {
      return res.status(400).json({ 
        message: "Ingredients must be a non-empty array." 
      });
    }

    const validTypes = ['solid', 'liquid', 'other'];
    const createdIngredients = [];
    const errors = [];

    for (const ingredientData of ingredients) {
      try {
        const { name, type } = ingredientData;

        if (!name || !type) {
          errors.push({ name: name || 'unknown', error: "Name and type are required" });
          continue;
        }

        if (!validTypes.includes(type)) {
          errors.push({ name, error: `Invalid type. Must be one of: ${validTypes.join(', ')}` });
          continue;
        }

        // Check if ingredient already exists
        const existingIngredient = await Ingredient.findOne({ 
          name: { $regex: new RegExp(`^${name}$`, 'i') } 
        });
        
        if (existingIngredient) {
          errors.push({ name, error: "Ingredient already exists" });
          continue;
        }

        const ingredient = new Ingredient({
          name: name.toLowerCase().trim(),
          type
        });

        await ingredient.save();
        createdIngredients.push(ingredient);
      } catch (err) {
        errors.push({ name: ingredientData.name || 'unknown', error: err.message });
      }
    }

    res.status(201).json({
      created: createdIngredients,
      errors,
      summary: {
        total: ingredients.length,
        created: createdIngredients.length,
        failed: errors.length
      }
    });
  } catch (err) {
    console.error('Bulk ingredient creation error:', err);
    res.status(500).json({ message: 'Server error creating ingredients' });
  }
});

// Get ingredient statistics
router.get('/stats/overview', async (req, res) => {
  try {
    const stats = await Ingredient.aggregate([
      {
        $group: {
          _id: '$type',
          count: { $sum: 1 }
        }
      }
    ]);

    const total = await Ingredient.countDocuments();

    res.json({
      total,
      byType: stats.reduce((acc, stat) => {
        acc[stat._id] = stat.count;
        return acc;
      }, {})
    });
  } catch (err) {
    console.error('Ingredient stats error:', err);
    res.status(500).json({ message: 'Server error fetching ingredient statistics' });
  }
});

module.exports = router;
