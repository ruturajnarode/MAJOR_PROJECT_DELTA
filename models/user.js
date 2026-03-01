const mongoose = require('mongoose');
const passportLocalMongoose = require('passport-local-mongoose');
const passportLocalMongoosePlugin = passportLocalMongoose.default || passportLocalMongoose;

const userSchema = new mongoose.Schema({
  firstName: {
    type: String,
    trim: true,
  },
  lastName: {
    type: String,
    trim: true,
  },
  email: {
    type: String,
    required: [true, 'Email is required.'],
    unique: true,
    trim: true,
    lowercase: true,
  },
  contactNumber: {
    type: String,
    trim: true,
  },
  address: {
    type: String,
    trim: true,
  },
});

userSchema.plugin(passportLocalMongoosePlugin);

const User = mongoose.model('User', userSchema);

module.exports = User;
