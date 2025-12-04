const mongoose = require('mongoose');

const listingSchema = new mongoose.Schema({
  title: {
    type: String,
    required: [true, 'Please provide a title for the listing'],
    maxlength: [100, 'Title cannot be more than 100 characters']
  },
  description: {
    type: String,
    required: [true, 'Please provide a description'],
    maxlength: [1000, 'Description cannot be more than 1000 characters']
  },
  category: {
    type: String,
    required: [true, 'Please specify a category'],
    enum: {
      values: ['skill', 'item'],
      message: 'Category must be either "skill" or "item"'
    }
  },
  imageUrl: {
    type: String,
    default: null
  },
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: [true, 'Listing must belong to a user']
  },
  createdAt: {
    type: Date,
    default: Date.now
  }
});

// Create an index on userId for faster queries on user's listings
listingSchema.index({ userId: 1 });

module.exports = mongoose.model('Listing', listingSchema);