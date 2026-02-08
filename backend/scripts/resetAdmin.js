// scripts/resetAdmin.js - Delete and Recreate Admin User

const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
require('dotenv').config();

const User = require('../models/User');

const resetAdmin = async () => {
  try {
    // Connect to MongoDB
    await mongoose.connect(process.env.MONGO_URI);
    console.log('✅ MongoDB Connected\n');

    // Step 1: Delete existing admin user
    const deleteResult = await User.deleteOne({ email: 'admin@gmail.com' });
    
    if (deleteResult.deletedCount > 0) {
      console.log('🗑️  Old admin user deleted\n');
    } else {
      console.log('ℹ️  No existing admin user found\n');
    }

    // Step 2: Create fresh admin user
    console.log('📝 Creating new admin user...\n');

    // DON'T hash here - let User model pre-save hook do it
    const admin = await User.create({
      username: 'admin',
      email: 'admin@gmail.com',
      password: 'Admin@123', // ← Plain text, model will hash it
      role: 'admin',
      staffName: 'Admin User',
      dateOfJoining: new Date(),
      isActive: true,
    });

    console.log('✅ Admin user created successfully!');
    console.log('================================');
    console.log('Email:', admin.email);
    console.log('Password: Admin@123');
    console.log('Role:', admin.role);
    console.log('================================\n');

    // Step 3: Verify password
    console.log('🔐 Verifying password...');
    const user = await User.findOne({ email: 'admin@gmail.com' }).select('+password');
    const isMatch = await bcrypt.compare('Admin@123', user.password);

    if (isMatch) {
      console.log('✅ PASSWORD VERIFIED! Login will work!\n');
      console.log('🚀 You can now login at: http://localhost:3000/login');
      console.log('📧 Email: admin@gmail.com');
      console.log('🔑 Password: Admin@123');
    } else {
      console.log('❌ PASSWORD VERIFICATION FAILED!');
    }

  } catch (error) {
    console.error('❌ Error:', error.message);
  } finally {
    mongoose.connection.close();
    process.exit(0);
  }
};

resetAdmin();