const reviewSchema = require('./reviewSchema');
const ExpressError = require('./expressError');

const validateReview = (req, res, next) => {
  const { error, value } = reviewSchema.validate(req.body, {
    abortEarly: false,
    stripUnknown: true,
  });

  if (error) {
    const message = error.details.map((detail) => detail.message).join(', ');
    return next(new ExpressError(400, message));
  }

  req.body = value;
  next();
};

module.exports = validateReview;