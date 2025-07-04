const mongoose = require('mongoose');
const Schema = mongoose.Schema;

const HardwareSchema = new Schema({
  name: {
    type: String,
    required: true,
    unique: true, // Hardware names should be unique in the master list
    trim: true,
    lowercase: true
  },
  type: { // e.g., 'cookware', 'utensil', 'appliance', 'bakeware', 'storage', 'other'
    type: String,
    enum: ['cookware', 'utensil', 'appliance', 'bakeware', 'storage', 'other'], // Example enum
    default: 'other'
  }
}, {
  timestamps: true // Adds createdAt and updatedAt timestamps
});

module.exports = mongoose.model('Hardware', HardwareSchema);