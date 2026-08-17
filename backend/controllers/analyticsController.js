const mongoose = require('mongoose');
const Order = require('../models/Order');
const Product = require('../models/Product');
const User = require('../models/User');
const Store = require('../models/Store');

// @desc    Get analytics metrics for a specific vendor's storefront
// @route   GET /api/analytics/vendor
// @access  Private (Vendor only)
exports.getVendorAnalytics = async (req, res, next) => {
  const storeId = req.user.storeId;
  
  if (!storeId) {
    return res.status(404).json({ success: false, error: 'No store registered for this vendor' });
  }

  try {
    const storeObjId = new mongoose.Types.ObjectId(storeId);
    
    // 1. Core Summary Metrics
    const totalSalesAggregate = await Order.aggregate([
      { $match: { storeId: storeObjId, paymentStatus: 'paid' } },
      { $group: { _id: null, total: { $sum: '$totalAmount' }, count: { $sum: 1 } } },
    ]);
    
    const totalSales = totalSalesAggregate[0]?.total || 0;
    const totalOrders = totalSalesAggregate[0]?.count || 0;
    
    // Count customers registered on this store
    const totalCustomers = await User.countDocuments({ role: 'customer', storeId: storeObjId });

    // 2. Daily Sales & Volume Trend (Last 7 Days)
    const sevenDaysAgo = new Date();
    sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);
    sevenDaysAgo.setHours(0, 0, 0, 0);

    const dailyTrend = await Order.aggregate([
      { 
        $match: { 
          storeId: storeObjId, 
          paymentStatus: 'paid', 
          createdAt: { $gte: sevenDaysAgo } 
        } 
      },
      {
        $group: {
          _id: { $dateToString: { format: '%Y-%m-%d', date: '$createdAt' } },
          revenue: { $sum: '$totalAmount' },
          orders: { $sum: 1 },
        },
      },
      { $sort: { _id: 1 } },
    ]);

    // Fill in dates that might be missing (zero sales) for continuous chart line
    const formattedTrend = [];
    for (let i = 6; i >= 0; i--) {
      const d = new Date();
      d.setDate(d.getDate() - i);
      const dateStr = d.toISOString().split('T')[0];
      
      const dayData = dailyTrend.find((item) => item._id === dateStr);
      formattedTrend.push({
        date: dateStr,
        revenue: dayData ? dayData.revenue : 0,
        orders: dayData ? dayData.orders : 0,
      });
    }

    // 3. Top Selling Products (Unwind Order Items)
    const topProducts = await Order.aggregate([
      { $match: { storeId: storeObjId, paymentStatus: 'paid' } },
      { $unwind: '$items' },
      {
        $group: {
          _id: '$items.productId',
          name: { $first: '$items.name' },
          sold: { $sum: '$items.quantity' },
          revenue: { $sum: { $multiply: ['$items.price', '$items.quantity'] } },
        },
      },
      { $sort: { sold: -1 } },
      { $limit: 5 },
    ]);

    // 4. Low Stock Alerts
    const lowStockAlerts = await Product.find({
      storeId: storeObjId,
      inventory: { $lte: 3 },
    }).select('name inventory price');

    res.status(200).json({
      success: true,
      summary: {
        totalSales,
        totalOrders,
        totalCustomers,
      },
      dailyTrend: formattedTrend,
      topProducts,
      lowStockAlerts,
    });
  } catch (error) {
    console.error('Vendor Analytics aggregation failed:', error);
    res.status(500).json({ success: false, error: error.message });
  }
};

// @desc    Get global SaaS platform metrics for Super Admins
// @route   GET /api/analytics/admin
// @access  Private (Super Admin only)
exports.getSuperAdminAnalytics = async (req, res, next) => {
  try {
    const totalStores = await Store.countDocuments({});
    const totalVendors = await User.countDocuments({ role: 'vendor' });
    const totalCustomers = await User.countDocuments({ role: 'customer' });
    
    // Overall Sales sum
    const totalSalesAggregate = await Order.aggregate([
      { $match: { paymentStatus: 'paid' } },
      { $group: { _id: null, total: { $sum: '$totalAmount' } } },
    ]);
    const globalSales = totalSalesAggregate[0]?.total || 0;

    res.status(200).json({
      success: true,
      globalSales,
      totalStores,
      totalVendors,
      totalCustomers,
    });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
};
