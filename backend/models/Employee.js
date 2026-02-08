// models/Employee.js - WITH STRICT VALIDATION (CORRECT VERSION)

const mongoose = require('mongoose');

const employeeSchema = new mongoose.Schema(
  {
    employeeId: {
      type: String,
      required: [true, 'Employee ID is required'],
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
      match: [/^[6-9]\d{9}$/, 'Please provide a valid Indian phone number'], //  STRICT
    },
    alternateNumber: {
      type: String,
      required: [true, 'Alternate number is required'],
      match: [/^[6-9]\d{9}$/, 'Please provide a valid Indian phone number'], //  STRICT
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
      required: [true, 'Work experience is required'], //  REQUIRED
    },
    designation: {
      type: String,
      required: [true, 'Designation is required'],
    },
    salary: {
      type: Number,
      required: [true, 'Salary is required'],
      min: [0, 'Salary cannot be negative'],
    },
    annualSalary: {
      type: Number,
      required: [true, 'Annual salary is required'],
      min: [0, 'Annual salary cannot be negative'],
    },
    dateOfJoining: {
      type: Date,
      required: [true, 'Date of joining is required'],
    },
    dateOfRelieving: {
      type: Date,
    },
    isStaff: {
      type: Boolean, //  KEEP AS Boolean
      required: [true, 'Staff status is required'],
      default: false,
    },
    staffDateOfJoining: {
      type: Date,
       validate: {
    validator: function(value) {
      // If isStaff is true, staffDateOfJoining is required
      if (this.isStaff && !value) {
        return false;
      }
      return true;
    },
    message: 'Staff date of joining is required when employee is staff'
  }
    },
    aadhaarNumber: {
      type: String,
      required: [true, 'Aadhaar number is required'],
      match: [/^\d{12}$/, 'Aadhaar must be exactly 12 digits'], //  STRICT
    },
    panNumber: {
      type: String,
      required: [true, 'PAN number is required'],
      uppercase: true,
      match: [/^[A-Z]{5}[0-9]{4}[A-Z]{1}$/, 'Invalid PAN format (e.g., ABCDE1234F)'], //  STRICT
    },
    accountNumber: {
      type: String,
      required: [true, 'Account number is required'],
    },
    employeeType: {
      type: String,
      required: [true, 'Employee type is required'],
      enum: ['Full-time', 'Part-time', 'Contract', 'Intern'],
    },
    photo: {
      type: String, // File path or URL
    },
    remarks: {
      type: String,
      required: [true, 'Remarks is required'], //  REQUIRED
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

// Virtual for full name
employeeSchema.virtual('fullName').get(function () {
  return `${this.firstName} ${this.lastName}`;
});

// Index for search
employeeSchema.index({ firstName: 'text', lastName: 'text', email: 'text', employeeId: 'text' });
//  Add BEFORE module.exports:
employeeSchema.pre('save', function() {
  // Clean contact numbers
  if (this.contactNumber) {
    this.contactNumber = this.contactNumber.replace(/[\s\-+]/g, '').replace(/^91/, '');
  }
  if (this.alternateNumber) {
    this.alternateNumber = this.alternateNumber.replace(/[\s\-+]/g, '').replace(/^91/, '');
  }
  
  // Clean Aadhaar - remove spaces
  if (this.aadhaarNumber) {
    this.aadhaarNumber = this.aadhaarNumber.replace(/\s/g, '');
  }
  
  // Clean PAN - uppercase, no spaces
  if (this.panNumber) {
    this.panNumber = this.panNumber.toUpperCase().replace(/\s/g, '');
  }
  
  // next();
});
module.exports = mongoose.model('Employee', employeeSchema);
