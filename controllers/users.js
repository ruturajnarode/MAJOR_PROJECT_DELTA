const passport = require('passport');
const User = require('../models/user');

const isSafeRedirectPath = (path) => {
  return typeof path === 'string' && path.startsWith('/') && !path.startsWith('//');
};

module.exports.renderSignupForm = (req, res) => {
  res.render('users/signup.ejs');
};

module.exports.signup = async (req, res) => {
  try {
    const { firstName, lastName, username, email, password } = req.body;
    const user = new User({ firstName, lastName, email, username });
    const registeredUser = await User.register(user, password);

    req.login(registeredUser, (err) => {
      if (err) {
        return res.redirect('/login');
      }
      req.flash('success', 'Welcome to Wanderlust!');
      res.redirect('/listings');
    });
  } catch (error) {
    req.flash('error', error.message || 'Unable to sign up.');
    res.redirect('/signup');
  }
};

module.exports.renderProfile = async (req, res) => {
  const user = await User.findById(req.user._id);
  if (!user) {
    req.flash('error', 'User not found.');
    return res.redirect('/listings');
  }
  res.render('users/profile.ejs', { user });
};

module.exports.renderEditProfileForm = async (req, res) => {
  const user = await User.findById(req.user._id);
  if (!user) {
    req.flash('error', 'User not found.');
    return res.redirect('/listings');
  }
  res.render('users/profile-edit.ejs', { user });
};

module.exports.updateProfile = async (req, res) => {
  const { user } = req.body;
  await User.findByIdAndUpdate(req.user._id, {
    firstName: user?.firstName || '',
    lastName: user?.lastName || '',
    email: user?.email || '',
    contactNumber: user?.contactNumber || '',
    address: user?.address || '',
  });
  req.flash('success', 'Profile updated successfully.');
  res.redirect('/profile');
};

module.exports.renderLoginForm = (req, res) => {
  const { redirect } = req.query;
  if (isSafeRedirectPath(redirect)) {
    req.session.returnTo = redirect;
  }
  res.render('users/login.ejs');
};

module.exports.login = [
  passport.authenticate('local', {
    failureFlash: true,
    failureRedirect: '/login',
  }),
  (req, res) => {
    req.flash('success', 'Welcome back! You are logged in.');
    const redirectUrl = res.locals.returnTo || '/listings';
    delete req.session.returnTo;
    res.redirect(redirectUrl);
  },
];

module.exports.logout = (req, res, next) => {
  req.logout((err) => {
    if (err) {
      return next(err);
    }
    req.flash('success', 'You have logged out successfully.');
    res.redirect('/listings');
  });
};