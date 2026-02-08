// models/Student.js - WITH STRICT VALIDATION (CORRECT VERSION)

const mongoose = require('mongoose');

const studentSchema = new mongoose.Schema(
  {
    studentId: {
      type: String,
      required: [true, 'Student ID is required'],
      unique: true,
      trim: true,
    },
    firstName: {
      type: String,
      required: [true, 'First name is required'],
      trim: true,
    },
    lastName: {
      type: String,
      required: [true, 'Last name is required'],
      trim: true,
    },
    fatherName: {
      type: String,
      required: [true, 'Father name is required'],
      trim: true,
    },
    motherName: {
      type: String,
      required: [true, 'Mother name is required'],
      trim: true,
    },
    dob: {
      type: Date,
      required: [true, 'Date of birth is required'],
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
    contactNumber: {
      type: String,
      required: [true, 'Contact number is required'],
      match: [/^[6-9]\d{9}$/, 'Please provide a valid Indian phone number'], 
    },
    alternateNumber: {
      type: String,
      required: [true, 'Alternate number is required'],
      match: [/^[6-9]\d{9}$/, 'Please provide a valid Indian phone number'], 
    },
    gender: {
      type: String,
      required: [true, 'Gender is required'],
      enum: ['Male', 'Female', 'Others'],
    },
    maritalStatus: {
      type: String,
      required: [true, 'Marital status is required'],
      enum: ['Married', 'Unmarried'],
    },
    qualification: {
      type: String,
      required: [true, 'Qualification is required'],
    },
    workExperience: {
      type: String,
      required: [true, 'Work experience is required'], 
    },
    course: {
      type: String,
      required: [true, 'Course is required'],
    },
    totalAmount: {
      type: Number,
      required: [true, 'Total amount is required'],
      min: [0, 'Total amount cannot be negative'],
    },
    remainingAmount: {
      type: Number,
      required: [true, 'Remaining amount is required'],
      min: [0, 'Remaining amount cannot be negative'],
      default: 0
    },
    mentor: {
      type: String,
      required: [true, 'Mentor is required'],
    },
    dateOfJoining: {
      type: Date,
      required: [true, 'Date of joining is required'],
    },
    studentStatus: {
      type: String,
      required: [true, 'Student status is required'],
      enum: ['Ongoing', 'Completed'],
      default: 'Ongoing',
    },
    studentImage: {
      type: String, // File path or URL
    },
    remarks: {
      type: String,
      required: [true, 'Remarks is required'], //  REQUIRED
    },
  },
  {
    timestamps: true,
  }
);

// Virtual for full name
studentSchema.virtual('fullName').get(function () {
  return `${this.firstName} ${this.lastName}`;
});

// Index for search
studentSchema.index({ firstName: 'text', lastName: 'text', email: 'text', studentId: 'text' });
studentSchema.pre('save', function() {
  // Clean contact numbers before saving
  if (this.contactNumber) {
    this.contactNumber = this.contactNumber.replace(/[\s\-+]/g, '').replace(/^91/, '');
  }
  if (this.alternateNumber) {
    this.alternateNumber = this.alternateNumber.replace(/[\s\-+]/g, '').replace(/^91/, '');
  }
  // next();
});


module.exports = mongoose.model('Student', studentSchema);

