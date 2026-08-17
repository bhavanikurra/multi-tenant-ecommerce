const express = require('express');
const { registerVendor, registerCustomer, login, getMe } = require('../controllers/authController');
const { protect } = require('../middleware/auth');

const router = express.Router();

router.post('/register-vendor', registerVendor);
router.post('/register-customer', registerCustomer);
router.post('/login', login);
router.get('/me', protect, getMe);

module.exports = router;
