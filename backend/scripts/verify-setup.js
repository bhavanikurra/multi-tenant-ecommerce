const mongoose = require('mongoose');
const { MongoMemoryServer } = require('mongodb-memory-server');

const User = require('../models/User');
const Store = require('../models/Store');
const Product = require('../models/Product');
const Order = require('../models/Order');

async function runVerification() {
  console.log('--- Starting Week 4 Database Indexing and Analytics Pipelines Verification ---');
  
  let mongod = null;
  
  try {
    console.log('Starting In-Memory MongoDB Server...');
    mongod = await MongoMemoryServer.create();
    const mongoUri = mongod.getUri();
    console.log(`In-Memory MongoDB Started at: ${mongoUri}`);

    await mongoose.connect(mongoUri);
    console.log('1. Database Connection: SUCCESS');
    
    // Clear test data
    await User.deleteMany({});
    await Store.deleteMany({});
    await Product.deleteMany({});
    await Order.deleteMany({});
    console.log('2. Database Reset: SUCCESS');

    // Create Store A
    console.log('3. Setting up Vendor A and Store A...');
    const vendorA = await User.create({
      name: 'Vendor Alice',
      email: 'alice@test-verify.com',
      password: 'password123',
      role: 'vendor',
    });
    
    const storeA = await Store.create({
      name: 'Alice Shoes Store',
      subdomain: 'test-subdomain-alice',
      owner: vendorA._id,
      theme: { primaryColor: '#059669', accentColor: '#d97706' }
    });
    
    vendorA.storeId = storeA._id;
    await vendorA.save();
    console.log(`   Store A created (subdomain: ${storeA.subdomain})`);

    // Verify Indexes
    console.log('4. Checking Database Query Indexes...');
    // Force index build (Mongoose index synchronization)
    await Order.createIndexes();
    await Product.createIndexes();
    
    const orderIndexes = await Order.collection.indexes();
    const compoundOrderIndexExists = orderIndexes.some(
      idx => idx.key.storeId === 1 && idx.key.createdAt === -1
    );
    const customerIndexExists = orderIndexes.some(idx => idx.key.customerId === 1);

    const productIndexes = await Product.collection.indexes();
    const compoundProductIndexExists = productIndexes.some(
      idx => idx.key.storeId === 1 && idx.key.category === 1
    );

    if (compoundOrderIndexExists && customerIndexExists && compoundProductIndexExists) {
      console.log('   Multi-tenant query indexing validation: SUCCESS');
    } else {
      throw new Error('Indexing validation failed. Make sure all indexes are registered.');
    }

    // Register Customer
    const customerA = await User.create({
      name: 'Charlie Customer',
      email: 'charlie@test-verify.com',
      password: 'customerpassword',
      role: 'customer',
      storeId: storeA._id,
    });

    // Create Products
    console.log('5. Creating Products with stock constraints...');
    const shoeProduct = await Product.create({
      storeId: storeA._id,
      name: 'Sport Joggers',
      price: 80.00,
      inventory: 2, // Low stock, should trigger alert
      category: 'Shoes',
    });
    
    const bootProduct = await Product.create({
      storeId: storeA._id,
      name: 'Classic Boots',
      price: 150.00,
      inventory: 15,
      category: 'Shoes',
    });
    console.log(`   Product 'Sport Joggers' created (Stock: ${shoeProduct.inventory}, Price: $${shoeProduct.price})`);
    console.log(`   Product 'Classic Boots' created (Stock: ${bootProduct.inventory}, Price: $${bootProduct.price})`);

    // Create Orders across different days to verify dailyTrend aggregation
    console.log('6. Logging Orders over consecutive dates...');
    
    const today = new Date();
    const yesterday = new Date();
    yesterday.setDate(yesterday.getDate() - 1);
    
    // Order 1 (Today): buying 1 Jogger ($80) and 1 Boot ($150) -> total $230
    const order1 = new Order({
      storeId: storeA._id,
      customerId: customerA._id,
      items: [
        { productId: shoeProduct._id, name: shoeProduct.name, price: shoeProduct.price, quantity: 1 },
        { productId: bootProduct._id, name: bootProduct.name, price: bootProduct.price, quantity: 1 }
      ],
      totalAmount: 230.00,
      shippingAddress: { addressLine1: 'St', city: 'NY', state: 'NY', postalCode: '10001', country: 'US' },
      paymentStatus: 'paid',
      createdAt: today
    });
    await order1.save();

    // Order 2 (Yesterday): buying 2 Joggers ($160) -> total $160
    const order2 = new Order({
      storeId: storeA._id,
      customerId: customerA._id,
      items: [
        { productId: shoeProduct._id, name: shoeProduct.name, price: shoeProduct.price, quantity: 2 }
      ],
      totalAmount: 160.00,
      shippingAddress: { addressLine1: 'St2', city: 'NY', state: 'NY', postalCode: '10001', country: 'US' },
      paymentStatus: 'paid',
      createdAt: yesterday
    });
    await order2.save();
    console.log('   Orders logged for Today and Yesterday.');

    // Run Analytics Aggregation Pipeline
    console.log('7. Compiling Analytics Pipeline queries...');
    const storeObjId = new mongoose.Types.ObjectId(storeA._id);

    // 7a. Summary Metrics
    const totalSalesAggregate = await Order.aggregate([
      { $match: { storeId: storeObjId, paymentStatus: 'paid' } },
      { $group: { _id: null, total: { $sum: '$totalAmount' }, count: { $sum: 1 } } },
    ]);
    const totalSales = totalSalesAggregate[0]?.total || 0;
    const totalOrders = totalSalesAggregate[0]?.count || 0;
    console.log(`   Summary stats: Total Sales: $${totalSales} (Expected: $390), Total Orders: ${totalOrders} (Expected: 2)`);
    if (totalSales !== 390 || totalOrders !== 2) {
      throw new Error('Summary calculations are incorrect.');
    }

    // 7b. Daily Trend Aggregation
    const sevenDaysAgo = new Date();
    sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);
    const dailyTrend = await Order.aggregate([
      { $match: { storeId: storeObjId, paymentStatus: 'paid', createdAt: { $gte: sevenDaysAgo } } },
      {
        $group: {
          _id: { $dateToString: { format: '%Y-%m-%d', date: '$createdAt' } },
          revenue: { $sum: '$totalAmount' },
          orders: { $sum: 1 },
        },
      },
      { $sort: { _id: 1 } },
    ]);
    console.log(`   Daily sales aggregate returned ${dailyTrend.length} days of data`);
    if (dailyTrend.length < 1) {
      throw new Error('Daily trend aggregation returned zero entries.');
    }

    // 7c. Top Selling Products Aggregation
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
    ]);
    console.log(`   Top Selling item: '${topProducts[0].name}' (Units: ${topProducts[0].sold}, Revenue: $${topProducts[0].revenue})`);
    if (topProducts[0].name !== 'Sport Joggers' || topProducts[0].sold !== 3) {
      throw new Error('Top selling product calculation is incorrect.');
    }

    // 7d. Stock Alerts
    const lowStockAlerts = await Product.find({
      storeId: storeObjId,
      inventory: { $lte: 3 },
    });
    console.log(`   Stock alerts triggered for ${lowStockAlerts.length} item(s)`);
    if (lowStockAlerts.length === 1 && lowStockAlerts[0].name === 'Sport Joggers') {
      console.log('   Stock alerts verification: SUCCESS');
    } else {
      throw new Error('Stock alert validation failed.');
    }

    console.log('--- ALL WEEK 4 ANALYTICS & DATABASE INDEX VERIFICATION CHECKS PASSED ---');
  } catch (error) {
    console.error('VERIFICATION ERROR:', error.message);
  } finally {
    await mongoose.connection.close();
    if (mongod) {
      await mongod.stop();
    }
    console.log('Database Connection and Memory Server Closed');
  }
}

runVerification();
