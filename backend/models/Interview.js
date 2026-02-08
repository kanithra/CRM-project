// models/Interview.js - CORRECTED & COMPLETE VERSION

const mongoose = require('mongoose');

const interviewSchema = new mongoose.Schema(
  {
    interviewDate: {
      type: Date,
      required: [true, 'Interview date is required'],
      validate: {
        validator: function(v) {
          // Interview date cannot be in future
          const today = new Date();
          today.setHours(23, 59, 59, 999);
          return v <= today;
        },
        message: 'Interview date cannot be in the future'
      }
    },
    interviewName: {
      type: String,
      required: [true, 'Interview name is required'],
      trim: true,
      minlength: [2, 'Name must be at least 2 characters'],
      maxlength: [100, 'Name cannot exceed 100 characters'],
    },
    email: {
      type: String,
      required: [true, 'Email is required'],
      lowercase: true,
      trim: true,
      //  FIXED: Better email validation
      match: [/^[^\s@]+@[^\s@]+\.[^\s@]+$/, 'Please provide a valid email'],
    },
    phoneNumber: {
      type: String,
      required: [true, 'Phone number is required'],
      validate: {
        validator: function(v) {
          // After cleaning in pre-save, should be 10 digits starting with 6-9
          return /^[6-9]\d{9}$/.test(v);
        },
        message: 'Please provide a valid 10-digit Indian phone number'
      }
    },
    qualification: {
      type: String,
      required: [true, 'Qualification is required'],
      trim: true,
      maxlength: [100, 'Qualification cannot exceed 100 characters'],
    },
    yearOfPassing: {
      type: String,
      required: [true, 'Year of passing is required'],
      //  ADDED: Year validation
      validate: {
        validator: function(v) {
          if (!/^\d{4}$/.test(v)) return false;
          const year = parseInt(v);
          const currentYear = new Date().getFullYear();
          return year >= 1950 && year <= currentYear + 5;
        },
        message: 'Year must be between 1950 and current year + 5'
      }
    },
    followUpDates: {
      type: String,
      required: [true, 'Follow up status is required'],
      enum: {
        values: ['Interviewed', 'Not interviewed', 'Call back', 'No response'],
        message: '{VALUE} is not a valid follow up status'
      }
    },
    scheduledDate: {
      type: Date,
      required: [true, 'Scheduled date is required'],
    },
    jobRole: {
      type: String,
      required: [true, 'Job role is required'],
      trim: true,
      maxlength: [100, 'Job role cannot exceed 100 characters'],
    },
    source: {
      type: String,
      required: [true, 'Source is required'],
      trim: true,
    },
    uploadImage: {
      type: String, // File path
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

//  ADDED: Custom validation for scheduled date
interviewSchema.path('scheduledDate').validate(function(value) {
  if (this.interviewDate && value < this.interviewDate) {
    return false;
  }
  return true;
}, 'Scheduled date cannot be before interview date');

//  ADDED: Pre-save hook to clean phone number
interviewSchema.pre('save', function() {
  // Clean phone number: remove spaces, dashes, plus signs, and leading 91
  if (this.phoneNumber) {
    this.phoneNumber = this.phoneNumber
      .replace(/[\s\-+]/g, '')
      .replace(/^91/, '');
  }
  
  // Ensure email is lowercase
  if (this.email) {
    this.email = this.email.toLowerCase().trim();
  }
  
  // next();
});

//  ADDED: Indexes for better search performance
interviewSchema.index({ interviewName: 'text', email: 'text', phoneNumber: 'text', jobRole: 'text' });
interviewSchema.index({ interviewDate: -1 });
interviewSchema.index({ scheduledDate: 1 });
interviewSchema.index({ followUpDates: 1 });
interviewSchema.index({ createdAt: -1 });

module.exports = mongoose.model('Interview', interviewSchema);