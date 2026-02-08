// models/Vendor.js - FIXED VALIDATION

const mongoose = require('mongoose');

const vendorSchema = new mongoose.Schema(
  {
    vendorId: {
      type: String,
      required: [true, 'Vendor ID is required'],
      unique: true,
      trim: true,
    },
    vendorName: {
      type: String,
      required: [true, 'Vendor name is required'],
      trim: true,
    },
    vendorType: {
      type: String,
      required: [true, 'Vendor type is required'],
      trim: true,
    },
    mobileNumber: {
      type: String,
      required: [true, 'Mobile number is required'],
      match: [/^[6-9]\d{9}$/, 'Please provide a valid Indian phone number'],
    },
    email: {
      type: String,
      required: [true, 'Email is required'],
      lowercase: true,
      trim: true,
      match: [/^\S+@\S+\.\S+$/, 'Please provide a valid email'],
    },
    address: {
      type: String,
      required: [true, 'Address is required'],
    },
    currentBalance: {
      type: Number,
      default: 0,
      min: [0, 'Current balance cannot be negative'],
    },
    paidAmount: {
      type: Number,
      default: 0,
      min: [0, 'Paid amount cannot be negative'],
    },
    remainingAmount: {
      type: Number,
      default: 0,
      min: [0, 'Remaining amount cannot be negative'],
    },
    comments: {
      type: String,
      required: [true, 'Comments is required'],
    },
  },
  {
    timestamps: true,
  }
);

// ✅ Pre-save hook to clean data and calculate remaining
vendorSchema.pre('save', function() {
  // Clean mobile number
  if (this.mobileNumber) {
    this.mobileNumber = this.mobileNumber.replace(/[\s\-+]/g, '').replace(/^91/, '');
  }
  
  // Auto-calculate remaining amount
  this.remainingAmount = Math.max(0, this.currentBalance - this.paidAmount);
});

// ❌ REMOVED PROBLEMATIC VALIDATOR:
// This validator doesn't work properly with findByIdAndUpdate
// because 'this' context is not the updated document
// 
// Instead, we validate in the controller before update

// Index for search
vendorSchema.index({ vendorName: 'text', email: 'text', mobileNumber: 'text' });

module.exports = mongoose.model('Vendor', vendorSchema);