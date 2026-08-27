// Authentication middleware validation - Member 3 (Backend Engineer)
const jwt = require('jsonwebtoken');
const User = require('../models/User');

// Protect routes - Verify JWT
const protect = async (req, res, next) => {
  let token;

  if (req.headers.authorization && req.headers.authorization.startsWith('Bearer')) {
    token = req.headers.authorization.split(' ')[1];
  }

  if (!token) {
    return res.status(401).json({
      success: false,
      error: 'Not authorized to access this route. Token missing.',
    });
  }

  try {
    // Verify token
    const decoded = jwt.verify(token, process.env.JWT_SECRET || 'super_secret_jwt_token_for_saas_platform_12345');

    // Get user from token
    const user = await User.findById(decoded.id).select('+password');

    if (!user) {
      return res.status(401).json({
        success: false,
        error: 'No user found with this token id.',
      });
    }

    // Dynamic Tenant checks:
    // If the authenticated user is a customer, verify they belong to the current store tenant (if a tenant is resolved)
    if (user.role === 'customer' && req.tenant) {
      if (!user.storeId || user.storeId.toString() !== req.tenant._id.toString()) {
        return res.status(403).json({
          success: false,
          error: 'Access denied. You are not a registered customer of this storefront.',
        });
      }
    }

    req.user = user;
    next();
  } catch (error) {
    console.error('Authentication Error:', error);
    return res.status(401).json({
      success: false,
      error: 'Not authorized to access this route. Invalid token.',
    });
  }
};

// Grant access to specific roles
const authorize = (...roles) => {
  return (req, res, next) => {
    if (!req.user) {
      return res.status(500).json({
        success: false,
        error: 'Authorization error: User profile not attached to request.',
      });
    }

    if (!roles.includes(req.user.role)) {
      return res.status(403).json({
        success: false,
        error: `User role '${req.user.role}' is not authorized to access this route.`,
      });
    }
    next();
  };
};

module.exports = { protect, authorize };
