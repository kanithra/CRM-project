// scripts/debugLogin.js - Debug login issue

const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
require('dotenv').config();

const User = require('../models/User');

const debugLogin = async () => {
  try {
    // Connect to MongoDB
    await mongoose.connect(process.env.MONGO_URI);
    console.log('✅ MongoDB Connected\n');

    // Find user
    const user = await User.findOne({ email: 'admin@gmail.com' }).select('+password');

    if (!user) {
      console.log('❌ User NOT FOUND in database!');
      console.log('📌 Run: node scripts/createAdmin.js');
      return;
    }

    console.log('✅ User Found!');
    console.log('================================');
    console.log('Email:', user.email);
    console.log('Username:', user.username);
    console.log('Role:', user.role);
    console.log('Is Active:', user.isActive);
    console.log('Password Hash:', user.password.substring(0, 20) + '...');
    console.log('================================\n');

    // Test password
    const testPassword = 'Admin@123';
    console.log('🔐 Testing Password:', testPassword);
    
    const isMatch = await bcrypt.compare(testPassword, user.password);
    
    if (isMatch) {
      console.log('✅ PASSWORD MATCH! Login should work!');
      console.log('\nLogin Credentials:');
      console.log('Email: admin@gmail.com');
      console.log('Password: Admin@123');
    } else {
      console.log('❌ PASSWORD MISMATCH!');
      console.log('⚠️  Password in database is incorrect');
      console.log('📌 Delete user and run createAdmin.js again');
    }

  } catch (error) {
    console.error('❌ Error:', error.message);
  } finally {
    mongoose.connection.close();
    process.exit(0);
  }
};

debugLogin();