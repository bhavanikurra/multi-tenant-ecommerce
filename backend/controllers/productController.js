const Product = require('../models/Product');

// @desc    Get all products for the resolved tenant store
// @route   GET /api/products
// @access  Public
exports.getProducts = async (req, res, next) => {
  try {
    if (!req.tenant) {
      return res.status(400).json({
        success: false,
        error: 'Tenant context is required to fetch products.',
      });
    }

    const { category } = req.query;
    const query = { storeId: req.tenant._id };

    if (category && category !== 'All') {
      query.category = { $regex: new RegExp(category, 'i') };
    }

    const products = await Product.find(query).sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      count: products.length,
      products,
    });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
};

// @desc    Get single product details
// @route   GET /api/products/:id
// @access  Public
exports.getProductById = async (req, res, next) => {
  try {
    if (!req.tenant) {
      return res.status(400).json({
        success: false,
        error: 'Tenant context is required.',
      });
    }

    const product = await Product.findById(req.params.id);

    if (!product) {
      return res.status(404).json({ success: false, error: 'Product not found' });
    }

    // Verify product belongs to current tenant
    if (product.storeId.toString() !== req.tenant._id.toString()) {
      return res.status(404).json({ success: false, error: 'Product not found under this storefront' });
    }

    res.status(200).json({
      success: true,
      product,
    });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
};

// @desc    Create a new product (Store-scoped)
// @route   POST /api/products
// @access  Private (Vendor only)
exports.createProduct = async (req, res, next) => {
  const { name, description, price, images, category, inventory, variants } = req.body;

  try {
    if (!req.tenant) {
      return res.status(400).json({
        success: false,
        error: 'Tenant context is required to create a product.',
      });
    }

    // Cross-tenant verification: verify vendor owns the active store
    if (req.user.storeId.toString() !== req.tenant._id.toString()) {
      return res.status(403).json({
        success: false,
        error: 'Access Denied. You can only create products for your own store.',
      });
    }

    const product = await Product.create({
      storeId: req.tenant._id,
      name,
      description,
      price,
      images,
      category,
      inventory,
      variants,
    });

    res.status(201).json({
      success: true,
      message: 'Product created successfully',
      product,
    });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
};

// @desc    Update an existing product
// @route   PUT /api/products/:id
// @access  Private (Vendor only)
exports.updateProduct = async (req, res, next) => {
  try {
    let product = await Product.findById(req.params.id);

    if (!product) {
      return res.status(404).json({ success: false, error: 'Product not found' });
    }

    // Verify vendor owns the store associated with this product
    if (product.storeId.toString() !== req.user.storeId.toString()) {
      return res.status(403).json({
        success: false,
        error: 'Access Denied. You do not have permission to modify this product.',
      });
    }

    product = await Product.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true,
    });

    res.status(200).json({
      success: true,
      message: 'Product updated successfully',
      product,
    });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
};

// @desc    Delete a product
// @route   DELETE /api/products/:id
// @access  Private (Vendor only)
exports.deleteProduct = async (req, res, next) => {
  try {
    const product = await Product.findById(req.params.id);

    if (!product) {
      return res.status(404).json({ success: false, error: 'Product not found' });
    }

    // Verify vendor owns the store associated with this product
    if (product.storeId.toString() !== req.user.storeId.toString()) {
      return res.status(403).json({
        success: false,
        error: 'Access Denied. You do not have permission to delete this product.',
      });
    }

    await product.deleteOne();

    res.status(200).json({
      success: true,
      message: 'Product deleted successfully',
    });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
};
