const Store = require('../models/Store');

const resolveTenant = async (req, res, next) => {
  let tenantIdentifier = req.headers['x-tenant-id'];

  // Fallback: Parse subdomain from hostname
  if (!tenantIdentifier) {
    const host = req.headers.host; // e.g., "my-store.localhost:5000" or "my-store.saas.com"
    if (host) {
      const parts = host.split('.');
      // If it contains more than just domain.com (or localhost) and the first part is not 'www' or 'localhost'
      if (parts.length > 1 && !parts[0].includes('localhost') && parts[0] !== 'www') {
        tenantIdentifier = parts[0];
      }
    }
  }

  // If no tenant header or subdomain is detected, it could be a platform-wide request (vendor registration, super admin action, etc.)
  if (!tenantIdentifier) {
    req.tenant = null;
    return next();
  }

  try {
    let store;
    // Check if tenantIdentifier is a valid Mongoose ObjectId or a subdomain slug
    if (tenantIdentifier.match(/^[0-9a-fA-F]{24}$/)) {
      store = await Store.findById(tenantIdentifier);
    } else {
      store = await Store.findOne({ subdomain: tenantIdentifier.toLowerCase() });
    }

    if (!store) {
      return res.status(404).json({
        success: false,
        error: `Store tenant '${tenantIdentifier}' not found`,
      });
    }

    if (store.status === 'suspended') {
      return res.status(403).json({
        success: false,
        error: `This store has been suspended. Please contact support.`,
      });
    }

    // Attach store to request context
    req.tenant = store;
    next();
  } catch (error) {
    console.error('Tenant resolution error:', error);
    res.status(500).json({ success: false, error: 'Internal server error during tenant verification' });
  }
};

module.exports = resolveTenant;
