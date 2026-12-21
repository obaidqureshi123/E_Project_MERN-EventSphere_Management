const { AppError } = require('./errorHandler');

/**
 * Validates required fields in req.body.
 */
const requireFields = (fields) => (req, res, next) => {
  const missing = fields.filter((field) => {
    const val = req.body[field];
    return val === undefined || val === null || (typeof val === 'string' && val.trim() === '');
  });
  if (missing.length > 0) {
    return next(new AppError(`Missing required field(s): ${missing.join(', ')}`, 400));
  }
  next();
};

module.exports = { requireFields };
