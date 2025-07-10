const mongoose = require('mongoose');
const Schema = mongoose.Schema;

const FamilySchema = new Schema({
  name: {
    type: String,
    required: true,
    trim: true,
    unique: false
  },
  creatorId: {
    type: Schema.Types.ObjectId,
    ref: 'User', // Refers to the 'User' collection
    required: true
  },
  joinCode: {
    type: String,
    required: true,
    trim: true,
    unique: true
  },
  recipes: [ // List of recipes associated with this family (references to Recipe collection)
    {
      type: Schema.Types.ObjectId,
      ref: 'Recipe'
    }
  ],
  ingredients: [ // List of ingredients in the family's pantry with amounts and units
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
      unit: {
        type: String,
        trim: true,
        required: true
      }
    }
  ],
  hardware: [ // List of hardware items owned by the family with amounts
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
      }
    }
  ],
  members: [ // List of user members with their permissions and relation within the family
    {
      user: {
        type: Schema.Types.ObjectId,
        ref: 'User', // Refers to the 'User' collection
        required: true
      },
      permissions: {
        type: String,
        enum: ['admin', 'viewer'],
        default: 'viewer'
      },
      relation: { // e.g., 'Mom', 'Dad', 'Child', 'Aunt', 'Uncle', 'Friend', 'Guest'
        type: String,
        trim: true
      },
      _id: false // Prevents Mongoose from creating an _id for subdocuments in this array
    }
  ],
  scheduledRecipes: [ // Recipes scheduled for the week (calendar)
    {
      recipe: {
        type: Schema.Types.ObjectId,
        ref: 'Recipe',
        required: true
      },
      weekday: {
        type: String,
        enum: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'],
        required: true
      },
      meal: {
        type: String,
        enum: ['Breakfast', 'Lunch', 'Dinner', 'Snack'],
        required: true
      },
      _id: false
    }
  ]
}, {
  timestamps: true // Adds createdAt and updatedAt timestamps
});

// Index for fast lookup of families a user belongs to
FamilySchema.index({ 'members.user': 1 });

module.exports = mongoose.model('Family', FamilySchema);