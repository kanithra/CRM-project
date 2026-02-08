// controllers/masterController.js - CORRECTED VERSION

const Counter = require('../models/Counter');
const User = require('../models/User');
const Course = require('../models/Course');

// ============================================
// ID GENERATION ENDPOINTS (Preview Only)
// ============================================

// @desc    Get next invoice number (Preview)
// @route   GET /api/master/invoice-no/next
// @access  Private
//  REPLACE getNextInvoiceNumber function with this:

// ✅ REPLACE COMPLETE FUNCTION:


// ============================================
// GET NEXT INVOICE NUMBER (PREVIEW ONLY)
// ============================================
// @desc    Get next available invoice number WITHOUT incrementing
// @route   GET /api/master/invoice-no/next
// @access  Private
// ============================================
// GET NEXT INVOICE NUMBER (PREVIEW ONLY)
// ============================================
// @desc    Get next available invoice number WITHOUT incrementing
// @route   GET /api/master/invoice-no/next
// @access  Private
exports.getNextInvoiceNumber = async (req, res) => {
  try {
    const year = new Date().getFullYear();
    
    console.log('=================================');
    console.log('📋 GET NEXT INVOICE NUMBER (PREVIEW)');
    console.log('=================================');
    
    // ✅ Find existing counter (DON'T modify it!)
    let counter = await Counter.findOne({ name: 'invoiceNumber' });
    
    if (!counter) {
      console.log('⚠️ Counter not found, creating at 0');
      counter = await Counter.create({
        name: 'invoiceNumber',
        seq: 0,
        prefix: `INV${year}`,
        suffix: ''
      });
    }
    
    console.log('📊 Current Counter Value:', counter.seq);
    
    // ✅ Calculate PREVIEW (counter + 1) WITHOUT saving
    const nextSeq = counter.seq + 1;
    const paddedSeq = String(nextSeq).padStart(3, '0');
    const previewInvoice = `INV${year}${paddedSeq}`;
    
    console.log('👁️ Preview Invoice:', previewInvoice);
    console.log('✅ Counter NOT modified (still at:', counter.seq + ')');
    console.log('=================================');
    
    res.status(200).json({
      success: true,
      data: previewInvoice,
      message: 'Preview only - counter unchanged'
    });
    
  } catch (error) {
    console.error('❌ Get next invoice number error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to generate invoice number',
      error: error.message
    });
  }
};

// @desc    Get next student ID (Preview)
// @route   GET /api/master/student-id/next
// @access  Private
exports.getNextStudentId = async (req, res) => {
  try {
    const year = new Date().getFullYear();
    
    let counter = await Counter.findOne({ name: 'studentId' });
    
    if (!counter) {
      counter = await Counter.create({ 
        name: 'studentId', 
        seq: 0, 
        prefix: `STU${year}` 
      });
    }
    
    const nextSeq = counter.seq + 1;
    const previewId = `STU${year}${String(nextSeq).padStart(3, '0')}`;
    
    res.status(200).json({
      success: true,
      data: previewId,
      message: 'This is the next available student ID'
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

// @desc    Get next employee ID (Preview)
// @route   GET /api/master/employee-id/next
// @access  Private
exports.getNextEmployeeId = async (req, res) => {
  try {
    const year = new Date().getFullYear();
    
    let counter = await Counter.findOne({ name: 'employeeId' });
    
    if (!counter) {
      counter = await Counter.create({ 
        name: 'employeeId', 
        seq: 0, 
        prefix: `EMP${year}` 
      });
    }
    
    const nextSeq = counter.seq + 1;
    const previewId = `EMP${year}${String(nextSeq).padStart(3, '0')}`;
    
    res.status(200).json({
      success: true,
      data: previewId,
      message: 'This is the next available employee ID'
    });
  } catch (error) {
    console.error('Get next employee ID error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch next employee ID',
      error: error.message
    });
  }
};

// ============================================
// STAFF/ADMIN MANAGEMENT
// ============================================

// @desc    Create staff/admin
// @route   POST /api/master/staff
// @access  Private (Admin only)
exports.createStaff = async (req, res) => {
  try {
    const { staffName, dateOfJoining, username, password, email, comments, role } = req.body;

    console.log('📥 Creating staff:', { username, email, role });

    //  Check if user already exists
    const existingUser = await User.findOne({ 
      $or: [{ username }, { email }] 
    });

    if (existingUser) {
      return res.status(400).json({
        success: false,
        message: 'Username or email already exists',
      });
    }

    //  Validate password strength
    const passwordRegex = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&#])[A-Za-z\d@$!%*?&#]{8,}$/;
    if (!passwordRegex.test(password)) {
      return res.status(400).json({
        success: false,
        message: 'Password must be at least 8 characters and contain uppercase, lowercase, number, and symbol',
      });
    }

    //  Create user
    const user = await User.create({
      username,
      email,
      password,
      role: role || 'staff',
      staffName,
      dateOfJoining,
    });

    // Remove password from response
    user.password = undefined;

    console.log(' Staff created successfully:', user.username);

    res.status(201).json({
      success: true,
      message: 'Staff created successfully',
      data: user,
    });
  } catch (error) {
    console.error(' Create staff error:', error);
    
    if (error.code === 11000) {
      return res.status(400).json({
        success: false,
        message: 'Username or email already exists',
      });
    }
    
    res.status(500).json({
      success: false,
      message: 'Server error',
      error: error.message,
    });
  }
};

// @desc    Get all admins/staff
// @route   GET /api/master/admins
// @access  Private
exports.getAllAdmins = async (req, res) => {
  try {
    const admins = await User.find({ isActive: true })
      .select('-password')
      .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      data: admins,
      count: admins.length,
    });
  } catch (error) {
    console.error('Get admins error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error',
      error: error.message,
    });
  }
};

// @desc    Delete admin/staff
// @route   DELETE /api/master/admins/:id
// @access  Private (Admin only)
exports.deleteAdmin = async (req, res) => {
  try {
    const user = await User.findById(req.params.id);

    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found',
      });
    }

    //  Soft delete
    await User.findByIdAndUpdate(req.params.id, { isActive: false });

    res.status(200).json({
      success: true,
      message: 'User deleted successfully',
    });
  } catch (error) {
    console.error('Delete admin error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error',
      error: error.message,
    });
  }
};

// ============================================
// COURSE MANAGEMENT
// ============================================

// @desc    Create course
// @route   POST /api/master/courses
// @access  Private
exports.createCourse = async (req, res) => {
  try {
    const { course, fees, duration } = req.body;

    console.log('📥 Creating course:', { course, fees, duration });

    //  Check if course already exists
    const existingCourse = await Course.findOne({ 
      course: { $regex: new RegExp(`^${course}$`, 'i') } 
    });

    if (existingCourse) {
      return res.status(400).json({
        success: false,
        message: 'Course already exists',
      });
    }

    const newCourse = await Course.create({
      course,
      fees: Number(fees),
      duration,
    });

    console.log(' Course created successfully:', newCourse.course);

    res.status(201).json({
      success: true,
      message: 'Course created successfully',
      data: newCourse,
    });
  } catch (error) {
    console.error(' Create course error:', error);
    
    if (error.code === 11000) {
      return res.status(400).json({
        success: false,
        message: 'Course already exists',
      });
    }
    
    res.status(500).json({
      success: false,
      message: 'Server error',
      error: error.message,
    });
  }
};

// @desc    Get all courses
// @route   GET /api/master/courses
// @access  Private
exports.getAllCourses = async (req, res) => {
  try {
    const courses = await Course.find({ isActive: true })
      .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      data: courses,
      count: courses.length,
    });
  } catch (error) {
    console.error('Get courses error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error',
      error: error.message,
    });
  }
};

// @desc    Update course
// @route   PUT /api/master/courses/:id
// @access  Private
exports.updateCourse = async (req, res) => {
  try {
    let course = await Course.findById(req.params.id);
    
    if (!course) {
      return res.status(404).json({
        success: false,
        message: 'Course not found',
      });
    }

    course = await Course.findByIdAndUpdate(
      req.params.id, 
      req.body, 
      {
        new: true,
        runValidators: true,
      }
    );

    res.status(200).json({
      success: true,
      message: 'Course updated successfully',
      data: course,
    });
  } catch (error) {
    console.error('Update course error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error',
      error: error.message,
    });
  }
};
exports.resetInvoiceCounter = async (req, res) => {
  try {
    const year = new Date().getFullYear();
    
    const counter = await Counter.findOneAndUpdate(
      { name: 'invoiceNumber' },
      { 
        seq: 0,
        prefix: `INV${year}`,
        suffix: ''
      },
      { 
        new: true,
        upsert: true // Create if doesn't exist
      }
    );
    
    console.log('✅ Invoice counter reset to 0');
    
    res.status(200).json({
      success: true,
      message: 'Invoice counter reset successfully',
      data: {
        name: counter.name,
        currentSeq: counter.seq,
        nextInvoice: `INV${year}001`
      }
    });
  } catch (error) {
    console.error('❌ Reset invoice counter error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to reset counter',
      error: error.message
    });
  }
};

// @desc    Delete course (Soft delete)
// @route   DELETE /api/master/courses/:id
// @access  Private
exports.deleteCourse = async (req, res) => {
  try {
    const course = await Course.findById(req.params.id);
    
    if (!course) {
      return res.status(404).json({
        success: false,
        message: 'Course not found',
      });
    }

    //  Soft delete - set isActive to false
    await Course.findByIdAndUpdate(req.params.id, { isActive: false });

    res.status(200).json({
      success: true,
      message: 'Course deleted successfully',
    });
  } catch (error) {
    console.error('Delete course error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error',
      error: error.message,
    });
  }
};

exports.updateAdmin = async (req, res) => {
  try {
    const { staffName, dateOfJoining, email, role, username } = req.body;
    
    console.log('📝 Updating admin:', req.params.id);
    console.log('📦 Update data:', req.body);

    const user = await User.findById(req.params.id);

    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found',
      });
    }

    // Check if email/username already exists (exclude current user)
    if (email !== user.email || username !== user.username) {
      const existingUser = await User.findOne({
        _id: { $ne: req.params.id },
        $or: [{ email }, { username }]
      });

      if (existingUser) {
        return res.status(400).json({
          success: false,
          message: 'Email or username already exists',
        });
      }
    }

    // Update user
    const updatedUser = await User.findByIdAndUpdate(
      req.params.id,
      {
        staffName,
        dateOfJoining,
        email,
        role,
        username,
      },
      { new: true, runValidators: true }
    ).select('-password');

    console.log('✅ Admin updated successfully:', updatedUser.username);

    res.status(200).json({
      success: true,
      message: 'Admin updated successfully',
      data: updatedUser,
    });
  } catch (error) {
    console.error('❌ Update admin error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error',
      error: error.message,
    });
  }
};