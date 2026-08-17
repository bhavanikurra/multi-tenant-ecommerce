const Stripe = require('stripe');
const Order = require('../models/Order');
const Product = require('../models/Product');
const Store = require('../models/Store');
const User = require('../models/User');
const { sendReceiptEmail } = require('../utils/email');

const stripeSecret = process.env.STRIPE_SECRET_KEY;
let stripe = null;

if (stripeSecret) {
  stripe = new Stripe(stripeSecret);
  console.log('Stripe SDK Initialized.');
} else {
  console.warn('Stripe SECRET KEY missing in environment. Real checkout flows are disabled; using local Mock Sandbox instead.');
}

// Helper: Reduce inventory levels after checkout
const reduceInventory = async (items) => {
  for (const item of items) {
    await Product.findByIdAndUpdate(item.productId, {
      $inc: { inventory: -item.quantity },
    });
  }
};

// @desc    Create a Stripe Checkout Session
// @route   POST /api/orders/checkout-session
// @access  Private (Customer only)
exports.createCheckoutSession = async (req, res) => {
  const { items, successUrl, cancelUrl, shippingAddress } = req.body;

  if (!stripe) {
    return res.status(400).json({
      success: false,
      error: 'Stripe payments are not configured on this server. Please use Mock Checkout.',
    });
  }

  if (!items || items.length === 0) {
    return res.status(400).json({ success: false, error: 'Cart is empty' });
  }

  try {
    // 1. Build Stripe Line Items
    const lineItems = [];
    for (const item of items) {
      const product = await Product.findById(item.productId);
      if (!product) {
        return res.status(404).json({ success: false, error: `Product not found: ${item.name}` });
      }
      
      if (product.inventory < item.quantity) {
        return res.status(400).json({ success: false, error: `Insufficient inventory for: ${item.name}` });
      }

      lineItems.push({
        price_data: {
          currency: 'usd',
          product_data: {
            name: product.name,
            images: product.images?.length > 0 ? [product.images[0]] : [],
          },
          unit_amount: Math.round(product.price * 100), // Stripe expects cents
        },
        quantity: item.quantity,
      });
    }

    // 2. Create Session
    const session = await stripe.checkout.sessions.create({
      payment_method_types: ['card'],
      line_items: lineItems,
      mode: 'payment',
      success_url: `${successUrl}?session_id={CHECKOUT_SESSION_ID}`,
      cancel_url: cancelUrl,
      metadata: {
        storeId: req.tenant._id.toString(),
        customerId: req.user._id.toString(),
        shippingAddress: JSON.stringify(shippingAddress),
        items: JSON.stringify(
          items.map((it) => ({
            productId: it.productId,
            name: it.name,
            price: it.price,
            quantity: it.quantity,
          }))
        ),
      },
    });

    res.status(200).json({
      success: true,
      sessionId: session.id,
      url: session.url,
    });
  } catch (error) {
    console.error('Stripe Checkout Error:', error);
    res.status(500).json({ success: false, error: error.message });
  }
};

// @desc    Handle Stripe Payment Webhooks
// @route   POST /api/orders/webhook
// @access  Public
exports.handleStripeWebhook = async (req, res) => {
  const sig = req.headers['stripe-signature'];
  const endpointSecret = process.env.STRIPE_WEBHOOK_SECRET;

  if (!stripe) {
    return res.status(400).send('Stripe not initialized');
  }

  let event;

  try {
    event = stripe.webhooks.constructEvent(req.body, sig, endpointSecret);
  } catch (err) {
    console.error('Webhook signature verification failed:', err.message);
    return res.status(400).send(`Webhook Error: ${err.message}`);
  }

  // Handle checkout.session.completed event
  if (event.type === 'checkout.session.completed') {
    const session = event.data.object;
    const metadata = session.metadata;

    try {
      const items = JSON.parse(metadata.items);
      const shippingAddress = JSON.parse(metadata.shippingAddress);
      
      const order = await Order.create({
        storeId: metadata.storeId,
        customerId: metadata.customerId,
        items,
        totalAmount: session.amount_total / 100, // back to dollars
        shippingAddress,
        paymentStatus: 'paid',
        paymentIntentId: session.payment_intent,
        orderStatus: 'processing',
      });

      // Reduce product stock
      await reduceInventory(items);

      // Trigger Email confirmation receipt
      const store = await Store.findById(metadata.storeId);
      const user = await User.findById(metadata.customerId);
      if (store && user) {
        await sendReceiptEmail(user.email, user.name, order, store);
      }

      console.log(`[Stripe Webhook] Order created successfully: ${order._id}`);
    } catch (dbError) {
      console.error('[Stripe Webhook] Failed to process order database logging:', dbError);
      return res.status(500).json({ received: false, error: dbError.message });
    }
  }

  res.json({ received: true });
};

// @desc    Process a simulated Sandbox Mock Checkout (Stripe bypassed)
// @route   POST /api/orders/mock-checkout
// @access  Private (Customer only)
exports.createMockCheckout = async (req, res) => {
  const { items, shippingAddress } = req.body;

  if (!req.tenant) {
    return res.status(400).json({ success: false, error: 'Tenant context is required.' });
  }

  if (!items || items.length === 0) {
    return res.status(400).json({ success: false, error: 'Cart is empty' });
  }

  try {
    let totalAmount = 0;
    const orderItems = [];

    // Verify stock and compute total
    for (const item of items) {
      const product = await Product.findById(item.productId);
      if (!product) {
        return res.status(404).json({ success: false, error: `Product not found: ${item.name}` });
      }

      if (product.inventory < item.quantity) {
        return res.status(400).json({
          success: false,
          error: `Insufficient inventory for product: ${product.name}. Stock: ${product.inventory}`,
        });
      }

      totalAmount += product.price * item.quantity;
      orderItems.push({
        productId: product._id,
        name: product.name,
        price: product.price,
        quantity: item.quantity,
      });
    }

    // Create Order Record directly
    const order = await Order.create({
      storeId: req.tenant._id,
      customerId: req.user._id,
      items: orderItems,
      totalAmount,
      shippingAddress,
      paymentStatus: 'paid',
      paymentIntentId: `mock_pi_${Math.random().toString(36).substring(7)}`,
      orderStatus: 'processing',
    });

    // Reduce stock levels
    await reduceInventory(orderItems);

    // Trigger transactional confirmation receipt
    await sendReceiptEmail(req.user.email, req.user.name, order, req.tenant);

    res.status(201).json({
      success: true,
      message: 'Simulated sandbox checkout transaction successful',
      order,
    });
  } catch (error) {
    console.error('Mock Checkout Error:', error);
    res.status(500).json({ success: false, error: error.message });
  }
};

// @desc    Get order history for customer or admin vendor
// @route   GET /api/orders/me
// @access  Private (Customer or Vendor only)
exports.getMyOrders = async (req, res) => {
  try {
    let query = {};

    if (req.user.role === 'customer') {
      if (!req.tenant) {
        return res.status(400).json({ success: false, error: 'Tenant context is required.' });
      }
      query = { customerId: req.user._id, storeId: req.tenant._id };
    } else if (req.user.role === 'vendor') {
      // Vendor gets all orders belonging to their store
      query = { storeId: req.user.storeId };
    } else {
      return res.status(403).json({ success: false, error: 'Access denied.' });
    }

    const orders = await Order.find(query).sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      count: orders.length,
      orders,
    });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
};
