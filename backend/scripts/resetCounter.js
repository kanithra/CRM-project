// scripts/resetCounter.js - Reset Student ID Counter to 1

const mongoose = require('mongoose');
const dotenv = require('dotenv');

// Load environment variables
dotenv.config();

// Connect to database
const connectDB = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log(' MongoDB Connected');
  } catch (error) {
    console.error(' MongoDB Connection Error:', error.message);
    process.exit(1);
  }
};

// Counter Schema (same as your Counter model)
const counterSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true,
    unique: true,
  },
  seq: {
    type: Number,
    default: 0,
  },
  prefix: String,
  suffix: String,
});

const Counter = mongoose.model('Counter', counterSchema);

// Reset the counter
const resetStudentIdCounter = async () => {
  try {
    console.log('\n🔄 Starting Student ID Counter Reset...\n');

    // Find and delete existing counter
    const existingCounter = await Counter.findOne({ name: 'studentId' });
    
    if (existingCounter) {
      console.log(`📊 Current Counter Value: ${existingCounter.seq}`);
      await Counter.deleteOne({ name: 'studentId' });
      console.log('🗑️  Deleted existing counter');
    } else {
      console.log('ℹ️  No existing counter found');
    }

    // Create new counter starting from 0 (will become 1 on first use)
    const newCounter = await Counter.create({
      name: 'studentId',
      seq: 0,
      prefix: `STU${new Date().getFullYear()}`,
      suffix: ''
    });

    console.log(' New counter created successfully!');
    console.log(`📊 New Counter Value: ${newCounter.seq}`);
    console.log(` Next Student ID will be: STU${new Date().getFullYear()}001`);
    
    console.log('\n Counter Reset Complete!\n');

  } catch (error) {
    console.error(' Error resetting counter:', error.message);
  } finally {
    // Close connection
    await mongoose.connection.close();
    console.log('👋 Database connection closed');
    process.exit(0);
  }
};

// Run the script
const run = async () => {
  await connectDB();
  await resetStudentIdCounter();
};

run();