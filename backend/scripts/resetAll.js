// scripts/resetAll.js - Delete All Students and Reset Counter

const mongoose = require('mongoose');
const dotenv = require('dotenv');
const fs = require('fs');
const path = require('path');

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

// Models
const counterSchema = new mongoose.Schema({
  name: { type: String, required: true, unique: true },
  seq: { type: Number, default: 0 },
  prefix: String,
  suffix: String,
});

const studentSchema = new mongoose.Schema({
  studentId: String,
  firstName: String,
  lastName: String,
  email: String,
  studentImage: String,
  // ... other fields
}, { timestamps: true });

const Counter = mongoose.model('Counter', counterSchema);
const Student = mongoose.model('Student', studentSchema);

// Reset everything
const resetAll = async () => {
  try {
    console.log('\n⚠️  WARNING: This will delete ALL students and reset the counter!\n');
    
    // Count existing records
    const studentCount = await Student.countDocuments();
    console.log(`📊 Found ${studentCount} students in database`);

    // Delete all students
    if (studentCount > 0) {
      await Student.deleteMany({});
      console.log('🗑️  Deleted all students');
    }

    // Delete student images from uploads folder
    const uploadsPath = path.join(__dirname, '../uploads/students');
    if (fs.existsSync(uploadsPath)) {
      const files = fs.readdirSync(uploadsPath);
      files.forEach(file => {
        fs.unlinkSync(path.join(uploadsPath, file));
      });
      console.log(`🗑️  Deleted ${files.length} student images`);
    }

    // Reset counter
    await Counter.deleteOne({ name: 'studentId' });
    await Counter.create({
      name: 'studentId',
      seq: 0,
      prefix: `STU${new Date().getFullYear()}`,
      suffix: ''
    });

    console.log(' Counter reset to 0');
    console.log(` Next Student ID will be: STU${new Date().getFullYear()}001`);
    
    console.log('\n Complete Reset Successful!\n');

  } catch (error) {
    console.error(' Error during reset:', error.message);
  } finally {
    await mongoose.connection.close();
    console.log('👋 Database connection closed');
    process.exit(0);
  }
};

// Run the script
const run = async () => {
  await connectDB();
  await resetAll();
};

run();