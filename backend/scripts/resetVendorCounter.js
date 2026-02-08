// scripts/resetVendorCounter.js - Reset Vendor ID Counter to 1

const mongoose = require('mongoose');
const dotenv = require('dotenv');

dotenv.config();

const connectDB = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log(' MongoDB Connected');
  } catch (error) {
    console.error(' MongoDB Connection Error:', error.message);
    process.exit(1);
  }
};

const counterSchema = new mongoose.Schema({
  name: { type: String, required: true, unique: true },
  seq: { type: Number, default: 0 },
  prefix: String,
  suffix: String,
});

const Counter = mongoose.model('Counter', counterSchema);

const resetVendorIdCounter = async () => {
  try {
    console.log('\n🔄 Starting Vendor ID Counter Reset...\n');

    const existingCounter = await Counter.findOne({ name: 'vendorId' });
    
    if (existingCounter) {
      console.log(`📊 Current Counter Value: ${existingCounter.seq}`);
      await Counter.deleteOne({ name: 'vendorId' });
      console.log('🗑️  Deleted existing counter');
    } else {
      console.log('ℹ️  No existing counter found');
    }

    const newCounter = await Counter.create({
      name: 'vendorId',
      seq: 0,
      prefix: `VEN${new Date().getFullYear()}`,
      suffix: ''
    });

    console.log(' New counter created successfully!');
    console.log(`📊 New Counter Value: ${newCounter.seq}`);
    console.log(` Next Vendor ID will be: VEN${new Date().getFullYear()}001`);
    console.log('\n Counter Reset Complete!\n');

  } catch (error) {
    console.error(' Error resetting counter:', error.message);
  } finally {
    await mongoose.connection.close();
    console.log('👋 Database connection closed');
    process.exit(0);
  }
};

const run = async () => {
  await connectDB();
  await resetVendorIdCounter();
};

run();