// models/Receipt.js - CORRECTED VERSION

const mongoose = require('mongoose');

const receiptSchema = new mongoose.Schema(
  {
    receiptType: {
      type: String,
      required: [true, 'Receipt type is required'],
      enum: {
        values: ['student-cash-in', 'customer-cash-in', 'cash-out'],
        message: '{VALUE} is not a valid receipt type'
      },
    },
    
    // ============================================
    // FOR STUDENT CASH IN
    // ============================================
    studentId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Student',
      required: function() {
        return this.receiptType === 'student-cash-in';
      },
    },
    studentName: {
      type: String,
      trim: true,
      required: function() {
        return this.receiptType === 'student-cash-in';
      },
    },
    
    // ============================================
    // FOR CUSTOMER CASH IN
    // ============================================
    customerId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Customer',
      required: function() {
        return this.receiptType === 'customer-cash-in';
      },
    },
    customerName: {
      type: String,
      trim: true,
      required: function() {
        return this.receiptType === 'customer-cash-in';
      },
    },
    
    // ============================================
    // FOR CASH IN (Student & Customer)
    // ============================================
    currentBalance: {
      type: Number,
      min: [0, 'Current balance cannot be negative'],
      required: function() {
        return this.receiptType === 'student-cash-in' || this.receiptType === 'customer-cash-in';
      },
    },
    paidAmount: {
      type: Number,
      required: function() {
        return this.receiptType === 'student-cash-in' || this.receiptType === 'customer-cash-in';
      },
      min: [0, 'Paid amount cannot be negative'],
    },
    remainingAmount: {
      type: Number,
      default: 0,
      min: [0, 'Remaining amount cannot be negative'],
    },
    
    // ============================================
    // FOR CASH OUT
    // ============================================
    recipientName: {
      type: String,
      trim: true,
      required: function() {
        return this.receiptType === 'cash-out';
      },
    },
    recipientType: {
      type: String,
      trim: true,
      required: function() {
        return this.receiptType === 'cash-out';
      },
    },
    amount: {
      type: Number,
      required: function() {
        return this.receiptType === 'cash-out';
      },
      min: [0, 'Amount cannot be negative'],
    },
    purpose: {
      type: String,
      trim: true,
      required: function() {
        return this.receiptType === 'cash-out';
      },
    },
    
    // ============================================
    // COMMON FIELDS
    // ============================================
    paymentType: {
      type: String,
      required: [true, 'Payment type is required'],
      enum: {
        values: ['Cash', 'Bank', 'Online pay'],
        message: '{VALUE} is not a valid payment type'
      },
    },
    comments: {
      type: String,
      trim: true,
      maxlength: [500, 'Comments cannot exceed 500 characters'],
    },
    date: {
      type: Date,
      default: Date.now,
      required: [true, 'Date is required'],
    },
    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
    },
  },
  {
    timestamps: true,
  }
);

//  Validate date is not in future
receiptSchema.path('date').validate(function(value) {
  const today = new Date();
  today.setHours(23, 59, 59, 999);
  return value <= today;
}, 'Receipt date cannot be in the future');

//  Validate paid amount doesn't exceed current balance
receiptSchema.path('paidAmount').validate(function(value) {
  if (this.receiptType === 'student-cash-in' || this.receiptType === 'customer-cash-in') {
    if (this.currentBalance && value > this.currentBalance) {
      return false;
    }
  }
  return true;
}, 'Paid amount cannot exceed current balance');

//  Pre-save hook to calculate remaining amount
receiptSchema.pre('save', function() {
  if (this.receiptType === 'student-cash-in' || this.receiptType === 'customer-cash-in') {
    this.remainingAmount = (this.currentBalance || 0) - (this.paidAmount || 0);
  }
  // next();
});

//  Indexes for faster queries
receiptSchema.index({ receiptType: 1, date: -1 });
receiptSchema.index({ studentId: 1 });
receiptSchema.index({ customerId: 1 });
receiptSchema.index({ createdAt: -1 });

module.exports = mongoose.model('Receipt', receiptSchema);