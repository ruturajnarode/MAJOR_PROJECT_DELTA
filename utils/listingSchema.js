const Joi = require('joi');

const listingSchema = Joi.object({
  listing: Joi.object({
    title: Joi.string().trim().required(),
    description: Joi.string().trim().required(),
    price: Joi.number().min(1).required(),
    capacity: Joi.number().min(1).required(),
    category: Joi.string().trim().valid('beach', 'mountain', 'desert').required(),
    location: Joi.string().trim().required(),
    country: Joi.string().trim().required(),
    image: Joi.object({
      filename: Joi.string().allow('').optional(),
      url: Joi.string().uri().allow('').optional(),
    }).optional(),
  }).required(),
});

module.exports = listingSchema;