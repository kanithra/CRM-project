//  models/Lead.js - CORRECTED VERSION

const mongoose = require('mongoose');

const leadSchema = new mongoose.Schema(
  {
    date: {
      type: Date,
      required: [true, 'Date is required'],
      default: Date.now,
    },
    name: {
      type: String,
      required: [true, 'Name is required'],
      trim: true,
    },
    qualification: {
      type: String,
      required: [true, 'Qualification is required'],
    },
    yearOfPassing: {
      type: String,
      required: [true, 'Year of passing is required'],
      validate: {
        validator: function(value) {
          const year = parseInt(value);
          return /^\d{4}$/.test(value) && year >= 1950 && year <= 2030;
        },
        message: 'Year of passing must be a valid 4-digit year between 1950 and 2030'
      }
    },
    phoneNumber: {
      type: String,
      required: [true, 'Phone number is required'],
      match: [/^[6-9]\d{9}$/, 'Please provide a valid Indian phone number'],
    },
    location: {
      type: String,
      required: [true, 'Location is required'],
    },
    followingUpdates: {
      type: String,
      required: [true, 'Following updates is required'],
      enum: ['Interest', 'Not interest', 'Call back', 'No response', 'Call done'],
    },
    detailsSent: {
      type: String,
      required: [true, 'Details sent is required'],
      enum: ['Yes', 'No'],
      default: 'No',
    },
    assignedTo: {
      type: String,
      required: [true, 'Assigned to is required'],
    },
    course: {
      type: String,
      required: [true, 'Course is required'],
    },
    source: {
      type: String,
      required: [true, 'Source is required'],
      enum: ['Facebook', 'Instagram', 'Referral', 'Ads'],
    },
    isRescheduled: {
      type: Boolean,
      default: false,
    },
    rescheduledDate: {
      type: Date,
    },
  },
  {
    timestamps: true,
  }
);

//  Pre-save hook to clean data
leadSchema.pre('save', function() {
  // Clean phone number
  if (this.phoneNumber) {
    this.phoneNumber = this.phoneNumber.replace(/[\s\-+]/g, '').replace(/^91/, '');
  }
  
  // next();
});

// Index for search and filtering
leadSchema.index({ name: 'text', phoneNumber: 'text', location: 'text' });
leadSchema.index({ date: -1 });
leadSchema.index({ followingUpdates: 1 });

module.exports = mongoose.model('Lead', leadSchema);