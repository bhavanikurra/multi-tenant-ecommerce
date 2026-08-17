const { MongoMemoryServer } = require('mongodb-memory-server');
require('dotenv').config();

async function startMemoryServer() {
  try {
    console.log('Starting In-Memory MongoDB Server for Local Development...');
    const mongod = await MongoMemoryServer.create();
    const uri = mongod.getUri();
    console.log(`In-Memory MongoDB Running at: ${uri}`);

    // Inject in-memory MongoDB URI to process env variables
    process.env.MONGODB_URI = uri;

    // Load and run the main Express server entry point
    require('./server');
  } catch (error) {
    console.error('Failed to start in-memory development database:', error);
    process.exit(1);
  }
}

startMemoryServer();
