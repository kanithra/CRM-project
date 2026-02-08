//  models/Customer.js - CORRECTED VERSION

const mongoose = require('mongoose');

const customerSchema = new mongoose.Schema(
  {
    clientName: {
      type: String,
      required: [true, 'Client name is required'],
      trim: true,
    },
    address: {
      type: String,
      required: [true, 'Address is required'],
    },
    contactNumber: {
      type: String,
      required: [true, 'Contact number is required'],
      match: [/^[6-9]\d{9}$/, 'Please provide a valid Indian phone number'],
    },
    date: {
      type: Date,
      required: [true, 'Date is required'],
      default: Date.now,
    },
    state: {
      type: String,
      required: [true, 'State is required'],
    },
    invoiceNumber: {
      type: String,
      required: [true, 'Invoice number is required'],
      unique: true,
      trim: true,
    },
    gstin: {
      type: String,
      required: [true, 'GSTIN is required'],
      match: [
        /^[0-9]{2}[A-Z]{5}[0-9]{4}[A-Z]{1}[1-9A-Z]{1}Z[0-9A-Z]{1}$/,
        'Invalid GSTIN format (e.g., 22AAAAA0000A1Z5)'
      ],
    },
    currentBalance: {
      type: Number,
      default: 0,
      // Note: This field will be used in Cash In/Out module
    },
    totalPaid: {
      type: Number,
      default: 0,
      // Note: This field will be used in Cash In/Out module
    },
  },
  {
    timestamps: true,
  }
);

//  Pre-save hook to clean data
customerSchema.pre('save', function() {
  // Clean contact number
  if (this.contactNumber) {
    this.contactNumber = this.contactNumber.replace(/[\s\-+]/g, '').replace(/^91/, '');
  }
  
  // Clean GSTIN - uppercase, no spaces
  if (this.gstin) {
    this.gstin = this.gstin.toUpperCase().replace(/\s/g, '');
  }
  
  // next();
});

// Index for search
customerSchema.index({ clientName: 'text', invoiceNumber: 'text', contactNumber: 'text' });

module.exports = mongoose.model('Customer', customerSchema);