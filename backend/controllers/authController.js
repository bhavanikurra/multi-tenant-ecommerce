const User = require('../models/User');
const Store = require('../models/Store');
const jwt = require('jsonwebtoken');

// Generate JWT Token
const signToken = (id) => {
  return jwt.sign({ id }, process.env.JWT_SECRET || 'super_secret_jwt_token_for_saas_platform_12345', {
    expiresIn: process.env.JWT_EXPIRES_IN || '7d',
  });
};

// @desc    Register a Vendor and set up a Store (Tenant)
// @route   POST /api/auth/register-vendor
// @access  Public
exports.registerVendor = async (req, res, next) => {
  const { name, email, password, storeName, subdomain } = req.body;

  if (!name || !email || !password || !storeName || !subdomain) {
    return res.status(400).json({
      success: false,
      error: 'Please provide all details: name, email, password, storeName, subdomain',
    });
  }

  try {
    // 1. Check if email already registered
    const userExists = await User.findOne({ email });
    if (userExists) {
      return res.status(400).json({ success: false, error: 'Email already registered' });
    }

    // 2. Check if subdomain already taken
    const subdomainExists = await Store.findOne({ subdomain: subdomain.toLowerCase() });
    if (subdomainExists) {
      return res.status(400).json({ success: false, error: 'Subdomain already taken. Choose another one.' });
    }

    // 3. Create Vendor User
    const user = await User.create({
      name,
      email,
      password,
      role: 'vendor',
    });

    // 4. Create Store linked to Vendor
    const store = await Store.create({
      name: storeName,
      subdomain: subdomain.toLowerCase(),
      owner: user._id,
    });

    // 5. Update user's store reference
    user.storeId = store._id;
    await user.save();

    // 6. Generate Token
    const token = signToken(user._id);

    res.status(201).json({
      success: true,
      token,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        storeId: user.storeId,
      },
      store,
    });
  } catch (error) {
    console.error('Vendor Registration Error:', error);
    res.status(500).json({ success: false, error: error.message });
  }
};

// @desc    Register a Customer for a specific Store (Tenant-scoped)
// @route   POST /api/auth/register-customer
// @access  Public (Requires resolved Store context)
exports.registerCustomer = async (req, res, next) => {
  const { name, email, password } = req.body;

  // Verify we are inside a tenant context
  if (!req.tenant) {
    return res.status(400).json({
      success: false,
      error: 'Customer registration is only possible within a specific storefront tenant.',
    });
  }

  if (!name || !email || !password) {
    return res.status(400).json({
      success: false,
      error: 'Please provide name, email, and password',
    });
  }

  try {
    // Check if email already registered (customers can use same email for separate stores in isolated environments, 
    // but in a shared DB system, we scope uniqueness. Here, user emails are globally unique, or unique per store.
    // Let's enforce globally unique for this phase for simplicity, or we can check within store.
    // We will do globally unique email checks).
    const userExists = await User.findOne({ email });
    if (userExists) {
      return res.status(400).json({ success: false, error: 'Email already registered' });
    }

    // Create Customer User scoped to store
    const user = await User.create({
      name,
      email,
      password,
      role: 'customer',
      storeId: req.tenant._id,
    });

    const token = signToken(user._id);

    res.status(201).json({
      success: true,
      token,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        storeId: user.storeId,
      },
    });
  } catch (error) {
    console.error('Customer Registration Error:', error);
    res.status(500).json({ success: false, error: error.message });
  }
};

// @desc    Authenticate User (Super Admin, Vendor, Customer)
// @route   POST /api/auth/login
// @access  Public
exports.login = async (req, res, next) => {
  const { email, password } = req.body;

  if (!email || !password) {
    return res.status(400).json({
      success: false,
      error: 'Please provide email and password',
    });
  }

  try {
    // Check user exists, fetch hashed password
    const user = await User.findOne({ email }).select('+password');
    if (!user) {
      return res.status(401).json({ success: false, error: 'Invalid credentials' });
    }

    // Verify password
    const isMatch = await user.matchPassword(password);
    if (!isMatch) {
      return res.status(401).json({ success: false, error: 'Invalid credentials' });
    }

    // If customer, verify they belong to the CURRENT store tenant
    if (user.role === 'customer') {
      if (!req.tenant) {
        return res.status(400).json({
          success: false,
          error: 'Please log in via the specific store website.',
        });
      }
      if (!user.storeId || user.storeId.toString() !== req.tenant._id.toString()) {
        return res.status(403).json({
          success: false,
          error: 'Access denied. Account is not registered on this storefront.',
        });
      }
    }

    const token = signToken(user._id);

    // Fetch store if vendor
    let store = null;
    if (user.role === 'vendor' && user.storeId) {
      store = await Store.findById(user.storeId);
    }

    res.status(200).json({
      success: true,
      token,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        storeId: user.storeId,
      },
      store,
    });
  } catch (error) {
    console.error('Login Error:', error);
    res.status(500).json({ success: false, error: error.message });
  }
};

// @desc    Get Current Logged In User profile
// @route   GET /api/auth/me
// @access  Private
exports.getMe = async (req, res, next) => {
  try {
    const user = await User.findById(req.user.id);
    let store = null;
    if (user.role === 'vendor' && user.storeId) {
      store = await Store.findById(user.storeId);
    }

    res.status(200).json({
      success: true,
      user,
      store,
    });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
};
