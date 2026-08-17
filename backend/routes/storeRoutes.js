const express = require('express');
const { getCurrentStore, updateStore } = require('../controllers/storeController');
const { protect, authorize } = require('../middleware/auth');

const router = express.Router();

router.get('/current', getCurrentStore);
router.put('/update', protect, authorize('vendor'), updateStore);

module.exports = router;
