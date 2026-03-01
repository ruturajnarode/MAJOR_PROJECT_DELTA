class ExpressError extends Error {
  constructor(statusCode = 500, message = 'Something went wrong.') {
    super(message);
    this.name = 'ExpressError';
    this.statusCode = statusCode;
  }
}

module.exports = ExpressError;
