const Joi = require('joi');

const productSchema = Joi.object({
  sku: Joi.string().required().trim().min(1).max(255),
  name: Joi.string().required().trim().min(1).max(500),
  brand: Joi.string().required().trim().min(1).max(255),
  color: Joi.string().allow('').trim().max(100),
  size: Joi.string().allow('').trim().max(50),
  mrp: Joi.number().positive().required(),
  price: Joi.number().positive().required(),
  quantity: Joi.number().integer().min(0).required()
});

const validateProduct = (productData) => {
  const { error, value } = productSchema.validate(productData, { 
    abortEarly: false,
    stripUnknown: true 
  });

  if (error) {
    const validationErrors = error.details.map(detail => ({
      field: detail.path.join('.'),
      message: detail.message
    }));
    return { isValid: false, errors: validationErrors, data: null };
  }

  // Additional business logic validation
  const businessErrors = [];

  if (value.price > value.mrp) {
    businessErrors.push({
      field: 'price',
      message: 'Price must be less than or equal to MRP'
    });
  }

  if (businessErrors.length > 0) {
    return { isValid: false, errors: businessErrors, data: null };
  }

  return { isValid: true, errors: [], data: value };
};

const validateSearchFilters = (filters) => {
  const schema = Joi.object({
    brand: Joi.string().trim().max(255),
    color: Joi.string().trim().max(100),
    minPrice: Joi.number().positive(),
    maxPrice: Joi.number().positive(),
    page: Joi.number().integer().min(1).default(1),
    limit: Joi.number().integer().min(1).max(100).default(10)
  });

  const { error, value } = schema.validate(filters, { 
    abortEarly: false,
    stripUnknown: true 
  });

  if (error) {
    const validationErrors = error.details.map(detail => ({
      field: detail.path.join('.'),
      message: detail.message
    }));
    return { isValid: false, errors: validationErrors, data: null };
  }

  // Additional validation for price range
  if (value.minPrice && value.maxPrice && value.minPrice > value.maxPrice) {
    return {
      isValid: false,
      errors: [{ field: 'priceRange', message: 'minPrice must be less than or equal to maxPrice' }],
      data: null
    };
  }

  return { isValid: true, errors: [], data: value };
};

module.exports = {
  validateProduct,
  validateSearchFilters
};
