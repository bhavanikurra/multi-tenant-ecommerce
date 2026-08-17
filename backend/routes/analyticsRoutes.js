const express = require('express');
const { getVendorAnalytics, getSuperAdminAnalytics } = require('../controllers/analyticsController');
const { protect, authorize } = require('../middleware/auth');

const router = express.Router();

router.get('/vendor', protect, authorize('vendor'), getVendorAnalytics);
router.get('/admin', protect, authorize('super_admin'), getSuperAdminAnalytics);

module.exports = router;
