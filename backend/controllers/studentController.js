// controllers/studentController.js - CLEAN VERSION (NO DUPLICATES)

const Student = require('../models/Student');
const Counter = require('../models/Counter');
const path = require('path');
const fs = require('fs');

// ============================================
// GET NEXT STUDENT ID
// ============================================
// @desc    Get next available Student ID
// @route   GET /api/students/next-id
// @access  Private
exports.getNextStudentId = async (req, res) => {
  try {
    const year = new Date().getFullYear();
    
    let counter = await Counter.findOne({ name: 'studentId' });
    
    if (!counter) {
      counter = await Counter.create({
        name: 'studentId',
        seq: 0,
        prefix: `STU${year}`,
        suffix: ''
      });
    }
    
    // ✅ Preview only - DON'T increment
    const nextSeq = counter.seq + 1;
    const paddedSeq = String(nextSeq).padStart(3, '0');
    const previewId = `STU${year}${paddedSeq}`;
    
    res.status(200).json({
      success: true,
      data: previewId
    });
  } catch (error) {
    console.error('Get next student ID error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch next student ID',
      error: error.message
    });
  }
};

// ============================================
// GET ALL STUDENTS
// ============================================
// @desc    Get all students with pagination and search
// @route   GET /api/students
// @access  Private
exports.getAllStudents = async (req, res) => {
  try {
    const { page = 1, limit = 10, search = '' } = req.query;

    const query = search
      ? {
          $or: [
            { firstName: { $regex: search, $options: 'i' } },
            { lastName: { $regex: search, $options: 'i' } },
            { email: { $regex: search, $options: 'i' } },
            { studentId: { $regex: search, $options: 'i' } },
          ],
        }
      : {};

    const students = await Student.find(query)
      .sort({ createdAt: -1 })
      .limit(limit * 1)
      .skip((page - 1) * limit);

    const count = await Student.countDocuments(query);

    res.status(200).json({
      success: true,
      data: students,
      totalPages: Math.ceil(count / limit),
      currentPage: page,
      total: count,
    });
  } catch (error) {
    console.error('Get students error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error',
      error: error.message,
    });
  }
};

// ============================================
// GET STUDENT BY ID
// ============================================
// @desc    Get student by ID
// @route   GET /api/students/:id
// @access  Private
exports.getStudentById = async (req, res) => {
  try {
    const student = await Student.findById(req.params.id);

    if (!student) {
      return res.status(404).json({
        success: false,
        message: 'Student not found',
      });
    }

    res.status(200).json({
      success: true,
      data: student,
    });
  } catch (error) {
    console.error('Get student error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error',
      error: error.message,
    });
  }
};

// ============================================
// CREATE NEW STUDENT
// ============================================
// @desc    Create new student WITH AUTO-INCREMENT
// @route   POST /api/students
// @access  Private
// ============================================
// CREATE NEW STUDENT
// ============================================
// @desc    Create new student WITH MANUAL/AUTO ID
// @route   POST /api/students
// @access  Private
exports.createStudent = async (req, res) => {
  try {
    const studentData = { ...req.body };
    
    //  CHECK: If studentId is provided manually (from SetStudentID page)
    if (!studentData.studentId || studentData.studentId.trim() === '') {
      //  No ID provided - Generate one automatically
      const year = new Date().getFullYear();
      await Counter.getNextSequence('studentId', `STU${year}`, '');
      
      const counter = await Counter.findOne({ name: 'studentId' });
      const paddedSeq = String(counter.seq).padStart(3, '0');
      studentData.studentId = `STU${year}${paddedSeq}`;
      
      console.log(' Auto-Generated Student ID:', studentData.studentId);
    } else {
      //  ID provided manually - Check if it already exists
      const existingStudent = await Student.findOne({ studentId: studentData.studentId });
      if (existingStudent) {
        return res.status(400).json({
          success: false,
          message: `Student ID "${studentData.studentId}" already exists. Please use a different ID.`,
        });
      }
      
      console.log(' Using Manually Set Student ID:', studentData.studentId);
      
      //  Increment counter to match this ID
      const year = new Date().getFullYear();
      const idNumber = parseInt(studentData.studentId.replace(`STU${year}`, ''));
      
      let counter = await Counter.findOne({ name: 'studentId' });
      if (!counter) {
        counter = await Counter.create({
          name: 'studentId',
          seq: idNumber,
          prefix: `STU${year}`,
          suffix: ''
        });
      } else if (idNumber > counter.seq) {
        counter.seq = idNumber;
        await counter.save();
      }
      
      console.log(' Counter updated to:', counter.seq);
    }

    // Handle file upload
    if (req.file) {
      studentData.studentImage = req.file.path;
      console.log('📷 Image path added:', req.file.path);
    }

    console.log('💾 Attempting to save student...');

    const student = await Student.create(studentData);

    console.log(' Student Created Successfully!');
    console.log('📄 MongoDB ID:', student._id);
    console.log(' Student Number:', student.studentId);
    console.log('====================================');

    res.status(201).json({
      success: true,
      message: 'Student created successfully',
      data: student,
    });
  } catch (error) {
    console.error('====================================');
    console.error(' CREATE STUDENT ERROR');
    console.error('====================================');
    console.error('Error Type:', error.name);
    console.error('Error Message:', error.message);
    
    // Handle Mongoose Validation Errors
    if (error.name === 'ValidationError') {
      const validationErrors = Object.keys(error.errors).map(key => ({
        field: key,
        message: error.errors[key].message,
        value: error.errors[key].value
      }));
      
      console.error('Validation Errors:', validationErrors);
      console.error('====================================');
      
      return res.status(400).json({
        success: false,
        message: 'Validation failed - Please check all required fields',
        error: error.message,
        details: validationErrors
      });
    }
    
    // Handle Duplicate Key Errors
    if (error.code === 11000) {
      const duplicateField = Object.keys(error.keyValue)[0];
      const duplicateValue = error.keyValue[duplicateField];
      
      console.error('Duplicate Key Error:');
      console.error('Field:', duplicateField);
      console.error('Value:', duplicateValue);
      console.error('====================================');
      
      return res.status(400).json({
        success: false,
        message: `Student with this ${duplicateField} already exists: ${duplicateValue}`,
        error: 'Duplicate entry',
        field: duplicateField
      });
    }
    
    // Handle Cast Errors
    if (error.name === 'CastError') {
      console.error('Cast Error:');
      console.error('Path:', error.path);
      console.error('Value:', error.value);
      console.error('====================================');
      
      return res.status(400).json({
        success: false,
        message: `Invalid ${error.path}: ${error.value}`,
        error: 'Invalid data type'
      });
    }
    
    // Other Server Errors
    console.error('Full Error Object:', error);
    console.error('====================================');
    
    res.status(500).json({
      success: false,
      message: 'Server error while creating student',
      error: error.message,
    });
  }
};

// ============================================
// UPDATE STUDENT
// ============================================
// @desc    Update student
// @route   PUT /api/students/:id
// @access  Private
exports.updateStudent = async (req, res) => {
  try {
    let student = await Student.findById(req.params.id);

    if (!student) {
      return res.status(404).json({
        success: false,
        message: 'Student not found',
      });
    }

    const updateData = { ...req.body };

    // Handle file upload
    if (req.file) {
      if (student.studentImage && fs.existsSync(student.studentImage)) {
        fs.unlinkSync(student.studentImage);
      }
      updateData.studentImage = req.file.path;
    }

    student = await Student.findByIdAndUpdate(req.params.id, updateData, {
      new: true,
      runValidators: true,
    });

    res.status(200).json({
      success: true,
      message: 'Student updated successfully',
      data: student,
    });
  } catch (error) {
    console.error('Update student error:', error);
    
    if (error.name === 'ValidationError') {
      return res.status(400).json({
        success: false,
        message: 'Validation failed',
        error: error.message,
      });
    }
    
    res.status(500).json({
      success: false,
      message: 'Server error',
      error: error.message,
    });
  }
};

// ============================================
// DELETE STUDENT
// ============================================
// @desc    Delete student
// @route   DELETE /api/students/:id
// @access  Private
exports.deleteStudent = async (req, res) => {
  try {
    const student = await Student.findById(req.params.id);

    if (!student) {
      return res.status(404).json({
        success: false,
        message: 'Student not found',
      });
    }

    if (student.studentImage && fs.existsSync(student.studentImage)) {
      fs.unlinkSync(student.studentImage);
    }

    await Student.findByIdAndDelete(req.params.id);

    res.status(200).json({
      success: true,
      message: 'Student deleted successfully',
    });
  } catch (error) {
    console.error('Delete student error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error',
      error: error.message,
    });
  }
};

// ============================================
// GET STUDENTS BY COURSE
// ============================================
// @desc    Get students by course
// @route   GET /api/students/course
// @access  Private
exports.getStudentsByCourse = async (req, res) => {
  try {
    const { course } = req.query;
    const students = await Student.find({ course });

    res.status(200).json({
      success: true,
      data: students,
      count: students.length,
    });
  } catch (error) {
    console.error('Get students by course error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error',
      error: error.message,
    });
  }
};

// ============================================
// GET STUDENTS BY STATUS
// ============================================
// @desc    Get students by status
// @route   GET /api/students/status
// @access  Private
exports.getStudentsByStatus = async (req, res) => {
  try {
    const { status } = req.query;
    const students = await Student.find({ studentStatus: status });

    res.status(200).json({
      success: true,
      data: students,
      count: students.length,
    });
  } catch (error) {
    console.error('Get students by status error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error',
      error: error.message,
    });
  }
};

// ============================================
// GET STUDENT STATS
// ============================================
// @desc    Get student stats
// @route   GET /api/students/stats
// @access  Private
exports.getStudentStats = async (req, res) => {
  try {
    const totalStudents = await Student.countDocuments();
    const ongoingStudents = await Student.countDocuments({ studentStatus: 'Ongoing' });
    const completedStudents = await Student.countDocuments({ studentStatus: 'Completed' });

    const currentYear = new Date().getFullYear();
    const studentsByCourse = await Student.aggregate([
      {
        $match: {
          dateOfJoining: {
            $gte: new Date(`${currentYear}-01-01`),
            $lte: new Date(`${currentYear}-12-31`),
          },
        },
      },
      {
        $group: {
          _id: '$course',
          count: { $sum: 1 },
        },
      },
    ]);

    res.status(200).json({
      success: true,
      data: {
        totalStudents,
        ongoingStudents,
        completedStudents,
        studentsByCourse,
      },
    });
  } catch (error) {
    console.error('Get student stats error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error',
      error: error.message,
    });
  }
};