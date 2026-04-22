const { StatusCodes } = require('http-status-codes');

const authorize = (...allowedRoles) => (req, res, next) => {
  if (!req.user || !allowedRoles.includes(req.user.role)) {
    return res.status(StatusCodes.FORBIDDEN).json({ success: false, message: 'Access denied' });
  }
  return next();
};

module.exports = authorize;