const Listing = require('../models/listing');
const Review = require('../models/reviews');

const isLoggedIn = (req, res, next) => {
  if (!req.isAuthenticated()) {
    req.session.returnTo = req.originalUrl;
    req.flash('error', 'You must be logged in first.');
    return res.redirect('/login');
  }
  next();
};

const saveRedirectUrl = (req, res, next) => {
  if (req.session.returnTo) {
    res.locals.returnTo = req.session.returnTo;
  }
  next();
};

const isListingOwner = async (req, res, next) => {
  const { id } = req.params;
  const listing = await Listing.findById(id);

  if (!listing) {
    req.flash('error', 'Listing not found.');
    return res.redirect('/listings');
  }

  if (!listing.owner || !listing.owner.equals(req.user._id)) {
    req.flash('error', 'You are not authorized to do that.');
    return res.redirect(`/listings/${id}`);
  }

  next();
};

const isReviewAuthor = async (req, res, next) => {
  const { id, reviewId } = req.params;
  const review = await Review.findById(reviewId);

  if (!review) {
    req.flash('error', 'Review not found.');
    return res.redirect(`/listings/${id}`);
  }

  if (!review.author || !review.author.equals(req.user._id)) {
    req.flash('error', 'You are not authorized to do that.');
    return res.redirect(`/listings/${id}`);
  }

  next();
};

module.exports = {
  isLoggedIn,
  saveRedirectUrl,
  isListingOwner,
  isReviewAuthor,
};
