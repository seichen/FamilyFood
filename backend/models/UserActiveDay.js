const mongoose = require('mongoose');
const Schema = mongoose.Schema;

const UserActiveDaySchema = new Schema({
  userId: {
    type: Schema.Types.ObjectId,
    ref: 'User', // Refers to the 'User' collection
    required: true
  },
  date: {
    type: Date,
    required: true,
    index: true, // Indexed for efficient date-based queries
    unique: true // Ensures only one active day entry per user per day
  },
  createdRecipes: [ // List of recipes created by the user on this specific day
    {
      type: Schema.Types.ObjectId,
      ref: 'Recipe' // Refers to the 'Recipe' collection
    }
  ]
}, {
  timestamps: true // Adds createdAt and updatedAt timestamps
});

module.exports = mongoose.model('UserActiveDay', UserActiveDaySchema);