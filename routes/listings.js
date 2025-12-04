const express = require('express');
const Listing = require('../models/Listing');
const auth = require('../middleware/auth');

const router = express.Router();

// GET /api/listings - Get all listings (public)
router.get('/', async (req, res) => {
  try {
    const listings = await Listing.find().populate('userId', 'name email');
    
    res.status(200).json({
      status: 'success',
      results: listings.length,
      data: {
        listings
      }
    });
  } catch (error) {
    console.error('Error fetching listings:', error);
    res.status(500).json({ 
      status: 'error', 
      message: 'Error fetching listings', 
      error: error.message 
    });
  }
});

// GET /api/listings/my-listings - Get current user's listings (protected)
router.get('/my-listings', auth, async (req, res) => {
  try {
    const listings = await Listing.find({ userId: req.user.id });
    
    res.status(200).json({
      status: 'success',
      results: listings.length,
      data: {
        listings
      }
    });
  } catch (error) {
    console.error('Error fetching user listings:', error);
    res.status(500).json({ 
      status: 'error', 
      message: 'Error fetching your listings', 
      error: error.message 
    });
  }
});

// GET /api/listings/:id - Get single listing by ID
router.get('/:id', async (req, res) => {
  try {
    const listing = await Listing.findById(req.params.id).populate('userId', 'name email');
    
    if (!listing) {
      return res.status(404).json({
        status: 'error',
        message: 'Listing not found'
      });
    }

    res.status(200).json({
      status: 'success',
      data: {
        listing
      }
    });
  } catch (error) {
    console.error('Error fetching listing:', error);
    res.status(500).json({ 
      status: 'error', 
      message: 'Error fetching listing', 
      error: error.message 
    });
  }
});

// POST /api/listings - Create new listing (protected)
router.post('/', auth, async (req, res) => {
  try {
    const { title, description, category, imageUrl } = req.body;

    const newListing = await Listing.create({
      title,
      description,
      category,
      imageUrl,
      userId: req.user.id
    });

    // Populate the user details in the response
    await newListing.populate('userId', 'name email');

    res.status(201).json({
      status: 'success',
      message: 'Listing created successfully',
      data: {
        listing: newListing
      }
    });
  } catch (error) {
    console.error('Error creating listing:', error);
    res.status(500).json({ 
      status: 'error', 
      message: 'Error creating listing', 
      error: error.message 
    });
  }
});

// PUT /api/listings/:id - Update listing (protected - only owner can update)
router.put('/:id', auth, async (req, res) => {
  try {
    const listing = await Listing.findById(req.params.id);

    if (!listing) {
      return res.status(404).json({
        status: 'error',
        message: 'Listing not found'
      });
    }

    // Check if the logged-in user is the owner of the listing
    if (listing.userId.toString() !== req.user.id) {
      return res.status(403).json({
        status: 'error',
        message: 'You are not authorized to update this listing'
      });
    }

    const updatedListing = await Listing.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true, runValidators: true }
    ).populate('userId', 'name email');

    res.status(200).json({
      status: 'success',
      message: 'Listing updated successfully',
      data: {
        listing: updatedListing
      }
    });
  } catch (error) {
    console.error('Error updating listing:', error);
    res.status(500).json({ 
      status: 'error', 
      message: 'Error updating listing', 
      error: error.message 
    });
  }
});

// DELETE /api/listings/:id - Delete listing (protected - only owner can delete)
router.delete('/:id', auth, async (req, res) => {
  try {
    const listing = await Listing.findById(req.params.id);

    if (!listing) {
      return res.status(404).json({
        status: 'error',
        message: 'Listing not found'
      });
    }

    // Check if the logged-in user is the owner of the listing
    if (listing.userId.toString() !== req.user.id) {
      return res.status(403).json({
        status: 'error',
        message: 'You are not authorized to delete this listing'
      });
    }

    await Listing.findByIdAndDelete(req.params.id);

    res.status(200).json({
      status: 'success',
      message: 'Listing deleted successfully'
    });
  } catch (error) {
    console.error('Error deleting listing:', error);
    res.status(500).json({ 
      status: 'error', 
      message: 'Error deleting listing', 
      error: error.message 
    });
  }
});

module.exports = router;