// models/Attendance.js - CORRECTED VERSION

const mongoose = require('mongoose');

const attendanceSchema = new mongoose.Schema(
  {
    employee: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Employee',
      required: [true, 'Please select an employee'],
    },
    employeeName: {
      type: String,
      required: [true, 'Employee name is required'],
      trim: true,
    },
    statusWork: {
      type: String,
      required: [true, 'Please specify work status'],
      enum: {
        values: ['Present', 'Absent', 'Half Day', 'Work From Home', 'On Leave'],
        message: '{VALUE} is not a valid status'
      },
    },
    permission: {
      type: String,
      enum: ['Yes', 'No'],
      default: 'No',
    },
    leave: {
      type: String,
      enum: ['Yes', 'No'],
      default: 'No',
    },
    inDate: {
      type: Date,
      required: [true, 'Please provide in date'],
    },
    inTime: {
      type: String,
      required: function() {
        return ['Present', 'Half Day', 'Work From Home'].includes(this.statusWork);
      },
    },
    outDate: {
      type: Date,
    },
    outTime: {
      type: String,
    },
    comments: {
      type: String,
      maxlength: [500, 'Comments cannot exceed 500 characters'],
    },
    totalHours: {
      type: Number,
      default: 0,
    },
    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: false,
    },
  },
  {
    timestamps: true,
  }
);

//  CRITICAL FIX: Pre-save hook with 'next' parameter
attendanceSchema.pre('save', function() {
  // Calculate total hours if both in and out times exist
  if (this.inTime && this.outTime && this.inDate && this.outDate) {
    try {
      // Create date-time objects
      const inDateTime = new Date(`${this.inDate.toISOString().split('T')[0]} ${this.inTime}`);
      const outDateTime = new Date(`${this.outDate.toISOString().split('T')[0]} ${this.outTime}`);
      
      // Calculate difference in milliseconds
      const diffMs = outDateTime - inDateTime;
      
      // Convert to hours and round to 2 decimal places
      const diffHours = diffMs / (1000 * 60 * 60);
      
      this.totalHours = Math.max(0, Math.round(diffHours * 100) / 100);
    } catch (error) {
      console.error('Error calculating hours:', error);
      this.totalHours = 0;
    }
  } else {
    this.totalHours = 0;
  }
  
  // next(); 
});

//  Custom validation: Out date cannot be before in date
attendanceSchema.path('outDate').validate(function(value) {
  if (!value) return true; // Optional field
  
  if (this.inDate && value < this.inDate) {
    return false;
  }
  return true;
}, 'Out date cannot be before in date');

//  Index for faster queries
attendanceSchema.index({ employee: 1, inDate: -1 });
attendanceSchema.index({ statusWork: 1 });
attendanceSchema.index({ createdAt: -1 });

module.exports = mongoose.model('Attendance', attendanceSchema);