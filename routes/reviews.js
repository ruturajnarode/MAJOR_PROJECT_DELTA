const express = require('express');
const mongoose = require('mongoose');
const ExpressError = require('../utils/expressError');
const wrapAsync = require('../utils/wrapError');
const validateReview = require('../utils/validateReview');
const { isLoggedIn, isReviewAuthor } = require('../utils/auth');
const reviewController = require('../controllers/reviews');

const router = express.Router({ mergeParams: true });

const ensureValidObjectId = (req, res, next) => {
  const { id } = req.params;
  if (!mongoose.isValidObjectId(id)) {
    return next(new ExpressError(400, 'Invalid listing id.'));
  }
  next();
};

const ensureValidReviewObjectId = (req, res, next) => {
  const { reviewId } = req.params;
  if (!mongoose.isValidObjectId(reviewId)) {
    return next(new ExpressError(400, 'Invalid review id.'));
  }
  next();
};

router.param('id', ensureValidObjectId);
router.param('reviewId', ensureValidReviewObjectId);

router.post('/', isLoggedIn, validateReview, wrapAsync(reviewController.createReview));

router.delete('/:reviewId', isLoggedIn, isReviewAuthor, wrapAsync(reviewController.deleteReview));

module.exports = router;
