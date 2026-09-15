const express = require('express');
const router = express.Router();
const Hardware = require('../models/Hardware');
const { authenticateToken } = require('../middleware/auth');

// Create a new hardware item
router.post('/', authenticateToken, async (req, res) => {
  try {
    const { name, type } = req.body;

    // Basic validation
    if (!name) {
      return res.status(400).json({ 
        message: "Name is required." 
      });
    }

    // Validate type enum if provided
    if (type) {
      const validTypes = ['cookware', 'utensil', 'appliance', 'bakeware', 'storage', 'other'];
      if (!validTypes.includes(type)) {
        return res.status(400).json({ 
          message: `Invalid hardware type. Must be one of: ${validTypes.join(', ')}` 
        });
      }
    }

    // Check if hardware already exists (case-insensitive)
    const existingHardware = await Hardware.findOne({ 
      name: { $regex: new RegExp(`^${name}$`, 'i') } 
    });
    
    if (existingHardware) {
      return res.status(400).json({ 
        message: "A hardware item with this name already exists." 
      });
    }

    // Create new hardware
    const hardware = new Hardware({
      name: name.toLowerCase().trim(),
      type: type || 'other'
    });

    await hardware.save();
    res.status(201).json(hardware);
  } catch (err) {
    console.error('Hardware creation error:', err);
    if (err.code === 11000) {
      return res.status(400).json({ message: "Hardware with this name already exists" });
    }
    res.status(500).json({ message: 'Server error creating hardware' });
  }
});

// Get all hardware items with pagination and search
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

    const hardware = await Hardware.find(query)
      .sort({ name: 1 })
      .limit(limit * 1)
      .skip((page - 1) * limit);

    const total = await Hardware.countDocuments(query);

    res.json({
      hardware,
      totalPages: Math.ceil(total / limit),
      currentPage: parseInt(page),
      total
    });
  } catch (err) {
    console.error('Hardware fetch error:', err);
    res.status(500).json({ message: 'Server error fetching hardware' });
  }
});

// Get a specific hardware item by ID
router.get('/:id', async (req, res) => {
  try {
    const hardware = await Hardware.findById(req.params.id);

    if (!hardware) {
      return res.status(404).json({ message: 'Hardware not found' });
    }

    res.json(hardware);
  } catch (err) {
    console.error('Hardware fetch error:', err);
    if (err.kind === 'ObjectId') {
      return res.status(400).json({ message: 'Invalid hardware ID' });
    }
    res.status(500).json({ message: 'Server error fetching hardware' });
  }
});

// Update a hardware item
router.put('/:id', authenticateToken, async (req, res) => {
  try {
    const { name, type } = req.body;

    // Find the hardware
    const hardware = await Hardware.findById(req.params.id);
    if (!hardware) {
      return res.status(404).json({ message: 'Hardware not found' });
    }

    // Basic validation
    if (name && !name.trim()) {
      return res.status(400).json({ message: "Hardware name cannot be empty" });
    }

    if (type) {
      const validTypes = ['cookware', 'utensil', 'appliance', 'bakeware', 'storage', 'other'];
      if (!validTypes.includes(type)) {
        return res.status(400).json({ 
          message: `Invalid hardware type. Must be one of: ${validTypes.join(', ')}` 
        });
      }
    }

    // Check if new name conflicts with existing hardware (case-insensitive)
    if (name && name.toLowerCase().trim() !== hardware.name) {
      const existingHardware = await Hardware.findOne({ 
        name: { $regex: new RegExp(`^${name}$`, 'i') },
        _id: { $ne: req.params.id } // Exclude current hardware
      });
      
      if (existingHardware) {
        return res.status(400).json({ 
          message: "A hardware item with this name already exists." 
        });
      }
    }

    // Update the hardware
    const updatedHardware = await Hardware.findByIdAndUpdate(
      req.params.id,
      {
        ...(name && { name: name.toLowerCase().trim() }),
        ...(type && { type })
      },
      { new: true }
    );

    res.json(updatedHardware);
  } catch (err) {
    console.error('Hardware update error:', err);
    if (err.kind === 'ObjectId') {
      return res.status(400).json({ message: 'Invalid hardware ID' });
    }
    if (err.code === 11000) {
      return res.status(400).json({ message: "Hardware with this name already exists" });
    }
    res.status(500).json({ message: 'Server error updating hardware' });
  }
});

// Delete a hardware item
router.delete('/:id', authenticateToken, async (req, res) => {
  try {
    const hardware = await Hardware.findById(req.params.id);
    if (!hardware) {
      return res.status(404).json({ message: 'Hardware not found' });
    }

    // TODO: Check if hardware is used in any recipes before deletion
    // This would require checking the Recipe collection for references
    // For now, we'll allow deletion but this should be implemented later

    await Hardware.findByIdAndDelete(req.params.id);
    res.json({ message: 'Hardware deleted successfully' });
  } catch (err) {
    console.error('Hardware deletion error:', err);
    if (err.kind === 'ObjectId') {
      return res.status(400).json({ message: 'Invalid hardware ID' });
    }
    res.status(500).json({ message: 'Server error deleting hardware' });
  }
});

// Bulk create hardware items (for seeding or admin use)
router.post('/bulk', authenticateToken, async (req, res) => {
  try {
    const { hardware } = req.body;

    if (!Array.isArray(hardware) || hardware.length === 0) {
      return res.status(400).json({ 
        message: "Hardware must be a non-empty array." 
      });
    }

    const validTypes = ['cookware', 'utensil', 'appliance', 'bakeware', 'storage', 'other'];
    const createdHardware = [];
    const errors = [];

    for (const hardwareData of hardware) {
      try {
        const { name, type } = hardwareData;

        if (!name) {
          errors.push({ name: 'unknown', error: "Name is required" });
          continue;
        }

        if (type && !validTypes.includes(type)) {
          errors.push({ name, error: `Invalid type. Must be one of: ${validTypes.join(', ')}` });
          continue;
        }

        // Check if hardware already exists
        const existingHardware = await Hardware.findOne({ 
          name: { $regex: new RegExp(`^${name}$`, 'i') } 
        });
        
        if (existingHardware) {
          errors.push({ name, error: "Hardware already exists" });
          continue;
        }

        const newHardware = new Hardware({
          name: name.toLowerCase().trim(),
          type: type || 'other'
        });

        await newHardware.save();
        createdHardware.push(newHardware);
      } catch (err) {
        errors.push({ name: hardwareData.name || 'unknown', error: err.message });
      }
    }

    res.status(201).json({
      created: createdHardware,
      errors,
      summary: {
        total: hardware.length,
        created: createdHardware.length,
        failed: errors.length
      }
    });
  } catch (err) {
    console.error('Bulk hardware creation error:', err);
    res.status(500).json({ message: 'Server error creating hardware' });
  }
});

// Get hardware statistics
router.get('/stats/overview', async (req, res) => {
  try {
    const stats = await Hardware.aggregate([
      {
        $group: {
          _id: '$type',
          count: { $sum: 1 }
        }
      }
    ]);

    const total = await Hardware.countDocuments();

    res.json({
      total,
      byType: stats.reduce((acc, stat) => {
        acc[stat._id] = stat.count;
        return acc;
      }, {})
    });
  } catch (err) {
    console.error('Hardware stats error:', err);
    res.status(500).json({ message: 'Server error fetching hardware statistics' });
  }
});

// Search hardware by name (for autocomplete)
router.get('/search/autocomplete', async (req, res) => {
  try {
    const { q, limit = 10 } = req.query;

    if (!q || q.trim().length < 2) {
      return res.status(400).json({ 
        message: "Search query must be at least 2 characters long" 
      });
    }

    const hardware = await Hardware.find({
      name: { $regex: q.trim(), $options: 'i' }
    })
    .select('name type')
    .sort({ name: 1 })
    .limit(parseInt(limit));

    res.json(hardware);
  } catch (err) {
    console.error('Hardware search error:', err);
    res.status(500).json({ message: 'Server error searching hardware' });
  }
});

module.exports = router;
