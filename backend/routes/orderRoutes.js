const express = require('express');
const {
  createCheckoutSession,
  handleStripeWebhook,
  createMockCheckout,
  getMyOrders,
} = require('../controllers/orderController');
const { protect, authorize } = require('../middleware/auth');

const router = express.Router();

// Webhook route must be public and expects raw request payload for validation
// (Parser will be handled specifically in server.js before JSON parser)
router.post('/webhook', handleStripeWebhook);

// Protected Customer Checkout routes
router.post('/checkout-session', protect, authorize('customer'), createCheckoutSession);
router.post('/mock-checkout', protect, authorize('customer'), createMockCheckout);

// Protected order listing route (Scoped dynamically to customer vs vendor)
router.get('/me', protect, authorize('customer', 'vendor'), getMyOrders);

module.exports = router;
