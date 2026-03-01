const Joi = require('joi');

const reviewSchema = Joi.object({
  review: Joi.object({
    rating: Joi.number().integer().min(1).max(5).required(),
    comment: Joi.string().trim().required(),
  }).required(),
});

module.exports = reviewSchema;