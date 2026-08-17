const Store = require('../models/Store');

// @desc    Get Current Store details (theme, settings, logo)
// @route   GET /api/store/current
// @access  Public
exports.getCurrentStore = async (req, res, next) => {
  try {
    if (!req.tenant) {
      return res.status(400).json({
        success: false,
        error: 'No tenant store context resolved. Provide an x-tenant-id header or access via a valid store subdomain.',
      });
    }

    res.status(200).json({
      success: true,
      store: req.tenant,
    });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
};

// @desc    Update Store details (theme colors, description, font, etc.)
// @route   PUT /api/store/update
// @access  Private (Vendor only)
exports.updateStore = async (req, res, next) => {
  const { name, description, logo, theme } = req.body;

  try {
    const store = await Store.findById(req.user.storeId);
    if (!store) {
      return res.status(404).json({ success: false, error: 'Store not found for this vendor' });
    }

    // Verify ownership
    if (store.owner.toString() !== req.user._id.toString()) {
      return res.status(403).json({ success: false, error: 'Access denied. You are not the owner of this store.' });
    }

    // Update settings
    if (name) store.name = name;
    if (description !== undefined) store.description = description;
    if (logo !== undefined) store.logo = logo;
    if (theme) {
      if (theme.primaryColor) store.theme.primaryColor = theme.primaryColor;
      if (theme.secondaryColor) store.theme.secondaryColor = theme.secondaryColor;
      if (theme.accentColor) store.theme.accentColor = theme.accentColor;
      if (theme.font) store.theme.font = theme.font;
    }

    await store.save();

    res.status(200).json({
      success: true,
      message: 'Store settings updated successfully',
      store,
    });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
};
