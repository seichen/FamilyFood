const mongoose = require('mongoose');
const Schema = mongoose.Schema;

const RecipeSchema = new Schema({
  name: {
    type: String,
    required: true,
    trim: true
  },
  type: { // e.g., breakfast, lunch, dinner, snack, dessert, appetizer, etc.
    type: String,
    required: true,
    enum: ['Breakfast', 'Lunch', 'Dinner', 'Snack', 'Dessert', 'Appetizer', 'Beverage', 'Other'] // Example enum values
  },
  creatorId: {
    type: Schema.Types.ObjectId,
    ref: 'User', // Refers to the 'User' collection
    // IMPORTANT: 'required' is removed/set to false so it can be null if the creator is deleted
    default: null
  },
  ingredients: [ // List of ingredients with amounts specific to this recipe
    {
      ingredient: {
        type: Schema.Types.ObjectId,
        ref: 'Ingredient', // Refers to the 'Ingredient' master list
        required: true
      },
      amount: {
        type: Number,
        required: true,
        min: 0
      },
      unit: { // e.g., 'grams', 'cups', 'ml', 'tsp', 'tbsp', 'units', etc.
        type: String,
        trim: true,
        required: true
      },
      _id: false // Prevents Mongoose from creating an _id for subdocuments in this array
    }
  ],
  hardware: [ // List of hardware items with amounts specific to this recipe
    {
      hardware: {
        type: Schema.Types.ObjectId,
        ref: 'Hardware', // Refers to the 'Hardware' master list
        required: true
      },
      amount: { // e.g., 1 (for one mixing bowl), 2 (for two baking sheets)
        type: Number,
        default: 1,
        min: 0
      },
      _id: false // Prevents Mongoose from creating an _id for subdocuments in this array
    }
  ],
  steps: { // Array of strings for sequential cooking steps
    type: [String],
    required: true
  },
  forkedFrom: { // Stores the ID of the original recipe if this one was forked
    type: Schema.Types.ObjectId,
    ref: 'Recipe', // Refers to another 'Recipe' document
    default: null // Will be null if it's an original recipe
  },
  isPublic: { // Indicates if the recipe is discoverable by other users for browsing/forking
    type: Boolean,
    default: false // Recipes are private by default
  }
}, {
  timestamps: true // Adds createdAt and updatedAt timestamps automatically
});

// Indexes for efficient querying
RecipeSchema.index({ creatorId: 1 }); // To quickly find recipes by a specific creator
RecipeSchema.index({ isPublic: 1 }); // To quickly find public recipes
RecipeSchema.index({ name: 'text' }); // For full-text search on recipe names (requires MongoDB text index setup)

module.exports = mongoose.model('Recipe', RecipeSchema);