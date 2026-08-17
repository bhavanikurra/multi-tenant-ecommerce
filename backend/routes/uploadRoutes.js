const express = require('express');
const { uploadImage } = require('../config/cloudinary');
const { protect, authorize } = require('../middleware/auth');

const router = express.Router();

// @desc    Upload image to Cloudinary (or mock fallback)
// @route   POST /api/upload
// @access  Private (Vendor only)
router.post('/', protect, authorize('vendor'), async (req, res) => {
  const { image, category } = req.body;

  if (!image) {
    return res.status(400).json({
      success: false,
      error: 'Please provide base64 image data under the key "image".',
    });
  }

  try {
    const result = await uploadImage(image, category || 'general');
    res.status(200).json({
      success: true,
      url: result.url,
      publicId: result.public_id,
    });
  } catch (error) {
    console.error('Upload route error:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to process image upload.',
    });
  }
});

module.exports = router;
