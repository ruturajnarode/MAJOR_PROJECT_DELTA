const express = require('express');
const wrapAsync = require('../utils/wrapError');
const { isLoggedIn, saveRedirectUrl } = require('../utils/auth');
const userController = require('../controllers/users');

const router = express.Router();

router.get('/signup', userController.renderSignupForm);

router.post('/signup', wrapAsync(userController.signup));

router.get('/profile', isLoggedIn, wrapAsync(userController.renderProfile));

router.get('/profile/edit', isLoggedIn, wrapAsync(userController.renderEditProfileForm));

router.post('/profile/edit', isLoggedIn, wrapAsync(userController.updateProfile));

router.get('/login', userController.renderLoginForm);

router.post(
  '/login',
  saveRedirectUrl,
  ...userController.login
);

router.post('/logout', userController.logout);

module.exports = router;
