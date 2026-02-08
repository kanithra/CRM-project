// models/Course.js - Course Model for Master Module

const mongoose = require('mongoose');

const courseSchema = new mongoose.Schema(
  {
    course: {
      type: String,
      required: [true, 'Course name is required'],
      trim: true,
      unique: true,
    },
    fees: {
      type: Number,
      required: [true, 'Fees is required'],
      min: [0, 'Fees cannot be negative'],
    },
    duration: {
      type: String,
      required: [true, 'Duration is required'],
      trim: true,
    },
    isActive: {
      type: Boolean,
      default: true,
    },
  },
  {
    timestamps: true,
  }
);

// Index for search
courseSchema.index({ course: 'text' });

module.exports = mongoose.model('Course', courseSchema);