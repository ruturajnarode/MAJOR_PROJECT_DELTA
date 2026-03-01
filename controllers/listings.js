const Listing = require('../models/listing');
const { cloudinary } = require('../utils/cloudConfig');
const { geocodeLocation, mapToken } = require('../utils/mapbox');

const validCategories = ['beach', 'mountain', 'desert'];

const escapeRegex = (value) => value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

const buildCloudinaryImage = async (req) => {
  if (req.file) {
    return {
      filename: req.file.filename,
      url: req.file.path,
    };
  }

  const imageUrl = req.body?.listing?.image?.url?.trim();
  if (imageUrl) {
    const uploadedImage = await cloudinary.uploader.upload(imageUrl, {
      folder: 'wanderlust_listings',
    });

    return {
      filename: uploadedImage.public_id,
      url: uploadedImage.secure_url,
    };
  }

  return null;
};

module.exports.index = async (req, res) => {
  const { q = '', location = '', minPrice = '', maxPrice = '', capacity = '', category = '' } = req.query;
  const query = {};

  if (q.trim()) {
    query.title = { $regex: escapeRegex(q.trim()), $options: 'i' };
  }

  if (location.trim()) {
    query.location = { $regex: escapeRegex(location.trim()), $options: 'i' };
  }

  if (category && validCategories.includes(category)) {
    query.category = category;
  }

  const min = Number.parseFloat(minPrice);
  const max = Number.parseFloat(maxPrice);
  if (Number.isFinite(min) || Number.isFinite(max)) {
    query.price = {};
    if (Number.isFinite(min)) {
      query.price.$gte = min;
    }
    if (Number.isFinite(max)) {
      query.price.$lte = max;
    }
  }

  const guestCapacity = Number.parseInt(capacity, 10);
  if (Number.isFinite(guestCapacity) && guestCapacity > 0) {
    query.capacity = { $gte: guestCapacity };
  }

  const allListing = await Listing.find(query).populate('reviews');
  res.render('index.ejs', {
    listings: allListing,
    filters: {
      q,
      location,
      minPrice,
      maxPrice,
      capacity,
      category,
    },
  });
};

module.exports.renderNewForm = (req, res) => {
  res.render('create.ejs');
};

module.exports.createListing = async (req, res) => {
  const newListing = new Listing(req.body.listing);
  const cloudinaryImage = await buildCloudinaryImage(req);
  const geometry = await geocodeLocation(newListing.location, newListing.country);

  if (cloudinaryImage) {
    newListing.image = cloudinaryImage;
  }

  if (geometry) {
    newListing.geometry = geometry;
  }

  newListing.owner = req.user._id;
  await newListing.save();
  req.flash('success', 'Listing created successfully.');
  res.redirect('/listings');
};

module.exports.showListing = async (req, res) => {
  const { id } = req.params;
  const listing = await Listing.findById(id)
    .populate('owner')
    .populate('reviews');

  if (!listing) {
    req.flash('error', 'Listing not found.');
    return res.redirect('/listings');
  }

  res.render('show.ejs', { listing, mapToken });
};

module.exports.renderEditForm = async (req, res) => {
  const { id } = req.params;
  const listing = await Listing.findById(id);

  if (!listing) {
    req.flash('error', 'Listing not found.');
    return res.redirect('/listings');
  }

  res.render('edit.ejs', { listing });
};

module.exports.updateListing = async (req, res) => {
  const { id } = req.params;
  const listingData = req.body.listing || {};
  const existingListing = await Listing.findById(id);

  if (!existingListing) {
    req.flash('error', 'Listing not found.');
    return res.redirect('/listings');
  }

  const cloudinaryImage = await buildCloudinaryImage(req);

  if (cloudinaryImage) {
    listingData.image = cloudinaryImage;
  }

  const nextLocation = listingData.location ?? existingListing.location;
  const nextCountry = listingData.country ?? existingListing.country;
  const shouldRefreshGeometry =
    listingData.location !== undefined ||
    listingData.country !== undefined ||
    !existingListing.geometry?.coordinates?.length;

  if (shouldRefreshGeometry) {
    const geometry = await geocodeLocation(nextLocation, nextCountry);
    if (geometry) {
      listingData.geometry = geometry;
    }
  }

  const listing = await Listing.findByIdAndUpdate(
    id,
    { ...listingData },
    { runValidators: true, new: true }
  );

  req.flash('success', 'Listing updated successfully.');
  res.redirect(`/listings/${id}`);
};

module.exports.deleteListing = async (req, res) => {
  const { id } = req.params;
  const listing = await Listing.findByIdAndDelete(id);

  if (!listing) {
    req.flash('error', 'Listing not found.');
    return res.redirect('/listings');
  }

  req.flash('success', 'Listing deleted successfully.');
  res.redirect('/listings');
};