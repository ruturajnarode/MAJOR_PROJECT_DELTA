const mongoose = require('mongoose');
const schema = mongoose.Schema;
const Review = require('./reviews');

const listingSchema = new schema({
  title: {
    type: String,
    required: [true, 'Title is required.'],
    trim: true,
  },
  description: {    
    type: String,
    required: [true, 'Description is required.'],
    trim: true,
  },    
  image: {
    filename: String,
    url: {
      type: String,
      default: "https://via.placeholder.com/150",
      set(v) {
        return v === "" ? "https://via.placeholder.com/150" : v;
      },
    },
  },
  price: {
    type: Number,
    required: [true, 'Price is required.'],
    min: [1, 'Price must be at least 1.'],
  },
  capacity: {
    type: Number,
    required: [true, 'Capacity is required.'],
    min: [1, 'Capacity must be at least 1.'],
    default: 1,
  },
  category: {
    type: String,
    required: [true, 'Category is required.'],
    enum: ['beach', 'mountain', 'desert'],
    default: 'beach',
    trim: true,
  },
  location: {   
    type: String,
    required: [true, 'Location is required.'],
    trim: true,
  },
  country: {    
    type: String,
    required: [true, 'Country is required.'],
    trim: true,
  },
  geometry: {
    type: {
      type: String,
      enum: ['Point'],
      default: 'Point',
    },
    coordinates: {
      type: [Number],
      default: undefined,
    },
  },
  owner: {
    type: schema.Types.ObjectId,
    ref: 'User',
  },
  reviews: [
    {
      type: schema.Types.ObjectId,
      ref: 'Review',
    },
  ],
});      

listingSchema.post('findOneAndDelete', async (listing) => {
  if (listing && listing.reviews.length) {
    await Review.deleteMany({ _id: { $in: listing.reviews } });
  }
});

const Listing = mongoose.model('Listing', listingSchema);
module.exports = Listing;