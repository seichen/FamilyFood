const mongoose = require('mongoose');
const Schema = mongoose.Schema;
const Recipe = require('./Recipe'); // Ensure path is correct to your Recipe model

const UserSchema = new Schema({
  email: {
    type: String,
    required: true,
    unique: true, // Enforce unique emails
    trim: true,
    lowercase: true
  },
  password: { // Only if using local authentication. Hash and salt this!
    type: String,
    // required: function() { return this.authenticationMethod === 'local'; } // Example conditional requirement
  },
  googleId: String, // For Google OAuth
  authenticationMethod: {
    type: String,
    enum: ['local', 'google'],
    required: true
  },
  name: {
    type: String,
    required: true,
    trim: true
  },
  birthday: Date,
  lastFamilyVisited: { // Reference to the most recently visited Family
    type: Schema.Types.ObjectId,
    ref: 'Family'
  },
  unitPreference: {
    type: String,
    enum: ['metric', 'imperial'],
    default: 'imperial'
  },
  joinedDate: {
    type: Date,
    default: Date.now
  },
  lastActiveDay: Date
}, {
  timestamps: true // Adds createdAt and updatedAt timestamps
});

// --- Pre-remove hook to handle recipes when a user is deleted ---
// This hook ensures that when a User document is deleted (using doc.deleteOne()),
// all Recipe documents created by this user will have their 'creatorId' field set to null.
UserSchema.pre('deleteOne', { document: true, query: false }, async function(next) {
  const userId = this._id; // 'this' refers to the user document being deleted

  try {
    // Find all recipes created by this user and set their creatorId to null
    await Recipe.updateMany(
      { creatorId: userId },
      { $set: { creatorId: null } }
    );
    console.log(`Recipes with creatorId ${userId} have been unlinked.`);
    next(); // Proceed with user deletion
  } catch (err) {
    console.error("Error unlinking recipes from deleted user:", err);
    next(err); // Pass error to stop deletion if unlinking fails
  }
});


module.exports = mongoose.model('User', UserSchema);