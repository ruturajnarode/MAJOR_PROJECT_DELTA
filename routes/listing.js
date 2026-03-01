const express = require('express');
const mongoose = require('mongoose');
const ExpressError = require('../utils/expressError');
const wrapAsync = require('../utils/wrapError');
const validateListing = require('../utils/validateListing');
const { isLoggedIn, isListingOwner } = require('../utils/auth');
const listingController = require('../controllers/listings');
const { upload } = require('../utils/cloudConfig');

const router = express.Router();

const ensureValidObjectId = (req, res, next) => {
  const { id } = req.params;
  if (!mongoose.isValidObjectId(id)) {
    return next(new ExpressError(400, 'Invalid listing id.'));
  }
  next();
};

router.param('id', ensureValidObjectId);

router.get('/', wrapAsync(listingController.index));

router.get('/new', isLoggedIn, listingController.renderNewForm);

router.post('/', isLoggedIn, upload.single('listingImage'), validateListing, wrapAsync(listingController.createListing));

router.get('/:id', wrapAsync(listingController.showListing));

router.get('/:id/edit', isLoggedIn, isListingOwner, wrapAsync(listingController.renderEditForm));

router.put('/:id', isLoggedIn, isListingOwner, upload.single('listingImage'), validateListing, wrapAsync(listingController.updateListing));

router.delete('/:id', isLoggedIn, isListingOwner, wrapAsync(listingController.deleteListing));

module.exports = router;
