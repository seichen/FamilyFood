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
  type: {
    type: String,
    enum: ['solid', 'liquid', 'other'], 
    /* 
    solids will use imperialSolid or metricSolid 
    liquids will use imperialLiquid or metricLiquid 
    other will just be 'unit' i.e. 1 egg, 1 banana, etc.
    */
    required: true
  }
}, {
  timestamps: true // Adds createdAt and updatedAt timestamps
});

module.exports = mongoose.model('Ingredient', IngredientSchema);