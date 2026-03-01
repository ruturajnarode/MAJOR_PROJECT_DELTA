const Listing = require('../models/listing');
const Review = require('../models/reviews');

module.exports.createReview = async (req, res) => {
  const { id } = req.params;
  const listing = await Listing.findById(id);

  if (!listing) {
    req.flash('error', 'Listing not found.');
    return res.redirect('/listings');
  }

  const newReview = new Review(req.body.review);
  newReview.author = req.user._id;
  await newReview.save();

  listing.reviews.push(newReview._id);
  await listing.save();

  console.log(`New review added: listing=${id}, review=${newReview._id}, rating=${newReview.rating}`);
  req.flash('success', 'Review added successfully.');
  res.redirect(`/listings/${id}`);
};

module.exports.deleteReview = async (req, res) => {
  const { id, reviewId } = req.params;

  const listing = await Listing.findByIdAndUpdate(
    id,
    { $pull: { reviews: reviewId } },
    { new: true }
  );

  if (!listing) {
    req.flash('error', 'Listing not found.');
    return res.redirect('/listings');
  }

  await Review.findByIdAndDelete(reviewId);
  req.flash('success', 'Review deleted successfully.');
  res.redirect(`/listings/${id}`);
};