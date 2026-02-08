// models/Invoice.js - GST/Non-GST Invoice Model

const mongoose = require('mongoose');

const invoiceItemSchema = new mongoose.Schema({
  sno: {
    type: Number,
    required: true,
  },
  description: {
    type: String,
    required: [true, 'Description is required'],
  },
  qty: {
    type: Number,
    required: [true, 'Quantity is required'],
    min: [1, 'Quantity must be at least 1'],
  },
  unitPrice: {
    type: Number,
    required: [true, 'Unit price is required'],
    min: [0, 'Unit price cannot be negative'],
  },
  price: {
    type: Number,
    required: [true, 'Price is required'],
    min: [0, 'Price cannot be negative'],
  },
});

const invoiceSchema = new mongoose.Schema(
  {
    invoiceType: {
      type: String,
      required: [true, 'Invoice type is required'],
      enum: ['GST', 'Non-GST'],
    },
    date: {
      type: Date,
      required: [true, 'Date is required'],
      default: Date.now,
    },
    invoiceNo: {
      type: String,
      required: [true, 'Invoice number is required'],
      unique: true,
      trim: true,
    },
    gstin: {
      type: String,
      match: [/^[0-9]{2}[A-Z]{5}[0-9]{4}[A-Z]{1}[1-9A-Z]{1}Z[0-9A-Z]{1}$/, 'Invalid GSTIN format'],
    },
    // Our Company Details
    ourAddress: {
      type: String,
      required: [true, 'Our address is required'],
    },
    ourPhoneNumber: {
      type: String,
      required: [true, 'Our phone number is required'],
    },
    // Client Details
    clientId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Customer',
    },
    clientName: {
      type: String,
      required: [true, 'Client name is required'],
    },
    clientAddress: {
      type: String,
      required: [true, 'Client address is required'],
    },
    clientGSTIN: {
      type: String,
    },
    // Invoice Items
    items: [invoiceItemSchema],
    // Calculations
    subtotal: {
      type: Number,
      required: [true, 'Subtotal is required'],
      min: [0, 'Subtotal cannot be negative'],
    },
    igst: {
      type: Number,
      default: 0,
    },
    total: {
      type: Number,
      required: [true, 'Total is required'],
      min: [0, 'Total cannot be negative'],
    },
    totalInWords: {
      type: String,
    },
    // Bank Details
    bankName: {
      type: String,
    },
    accountNumber: {
      type: String,
    },
    ifscCode: {
      type: String,
    },
    branch: {
      type: String,
    },
  },
  {
    timestamps: true,
  }
);

module.exports = mongoose.model('Invoice', invoiceSchema);