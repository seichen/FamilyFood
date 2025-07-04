const mongoose = require('mongoose');
const Schema = mongoose.Schema;

const IngredientSchema = new Schema({
  name: {
    type: String,
    required: true,
    unique: true, // Ingredient names should be unique in the master list
    trim: true,
    lowercase: true
  },
  type: { // e.g., 'solid', 'liquid', 'spice', 'dairy', 'meat', 'produce', etc.
    type: String,
    enum: ['solid', 'liquid', 'spice', 'dairy', 'meat', 'produce', 'other'], // Example enum
    required: true
  }
}, {
  timestamps: true // Adds createdAt and updatedAt timestamps
});

module.exports = mongoose.model('Ingredient', IngredientSchema);