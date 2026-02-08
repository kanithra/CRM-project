// controllers/employeeController.js - COMPLETE VERSION

const Employee = require('../models/Employee');
const Counter = require('../models/Counter'); //  THIS WAS MISSING!
const fs = require('fs');

// ============================================
// GET NEXT EMPLOYEE ID
// ============================================
// @desc    Get next available Employee ID
// @route   GET /api/employees/next-id
// @access  Private
exports.getNextEmployeeId = async (req, res) => {
  try {
    const year = new Date().getFullYear();
    
    let counter = await Counter.findOne({ name: 'employeeId' });
    
    if (!counter) {
      counter = await Counter.create({
        name: 'employeeId',
        seq: 0,
        prefix: `EMP${year}`,
        suffix: ''
      });
    }
    
    // ✅ Preview only - DON'T increment
    const nextSeq = counter.seq + 1;
    const paddedSeq = String(nextSeq).padStart(3, '0');
    const previewId = `EMP${year}${paddedSeq}`;
    
    res.status(200).json({
      success: true,
      data: previewId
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
// GET ALL EMPLOYEES
// ============================================
// @desc    Get all employees with pagination and search
// @route   GET /api/employees
// @access  Private
exports.getAllEmployees = async (req, res) => {
  try {
    const { page = 1, limit = 10, search = '' } = req.query;

    const query = search
      ? {
          $or: [
            { firstName: { $regex: search, $options: 'i' } },
            { lastName: { $regex: search, $options: 'i' } },
            { email: { $regex: search, $options: 'i' } },
            { employeeId: { $regex: search, $options: 'i' } },
          ],
        }
      : {};

    const employees = await Employee.find(query)
      .sort({ createdAt: -1 })
      .limit(limit * 1)
      .skip((page - 1) * limit);

    const count = await Employee.countDocuments(query);

    res.status(200).json({
      success: true,
      data: employees,
      totalPages: Math.ceil(count / limit),
      currentPage: page,
      total: count,
    });
  } catch (error) {
    console.error('Get employees error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error',
      error: error.message,
    });
  }
};

// ============================================
// GET EMPLOYEE BY ID
// ============================================
// @desc    Get employee by ID
// @route   GET /api/employees/:id
// @access  Private
exports.getEmployeeById = async (req, res) => {
  try {
    const employee = await Employee.findById(req.params.id);

    if (!employee) {
      return res.status(404).json({
        success: false,
        message: 'Employee not found',
      });
    }

    res.status(200).json({
      success: true,
      data: employee,
    });
  } catch (error) {
    console.error('Get employee error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error',
      error: error.message,
    });
  }
};

// ============================================
// CREATE EMPLOYEE
// ============================================
// @desc    Create new employee
// @route   POST /api/employees
// @access  Private
//  REPLACE ONLY createEmployee function:

exports.createEmployee = async (req, res) => {
  try {
    console.log('====================================');
    console.log('📥 CREATE EMPLOYEE REQUEST');
    console.log('====================================');
    console.log('📝 Body Data:', req.body);
    console.log('📎 File:', req.file ? req.file.filename : 'No file');

    const employeeData = { ...req.body };

    //  CHECK: If employeeId is provided manually
    if (!employeeData.employeeId || employeeData.employeeId.trim() === '') {
      //  No ID - Generate automatically
      const year = new Date().getFullYear();
      await Counter.getNextSequence('employeeId', `EMP${year}`, '');
      
      const counter = await Counter.findOne({ name: 'employeeId' });
      const paddedSeq = String(counter.seq).padStart(3, '0');
      employeeData.employeeId = `EMP${year}${paddedSeq}`;
      
      console.log(' Auto-Generated Employee ID:', employeeData.employeeId);
    } else {
      //  ID provided manually - Check duplicate
      const existingEmployee = await Employee.findOne({ employeeId: employeeData.employeeId });
      if (existingEmployee) {
        return res.status(400).json({
          success: false,
          message: `Employee ID "${employeeData.employeeId}" already exists. Please use a different ID.`,
        });
      }
      
      console.log(' Using Manually Set Employee ID:', employeeData.employeeId);
      
      //  Update counter
      const year = new Date().getFullYear();
      const idNumber = parseInt(employeeData.employeeId.replace(`EMP${year}`, ''));
      
      let counter = await Counter.findOne({ name: 'employeeId' });
      if (!counter) {
        counter = await Counter.create({
          name: 'employeeId',
          seq: idNumber,
          prefix: `EMP${year}`,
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
      employeeData.photo = req.file.path;
      console.log(' Photo uploaded:', req.file.path);
    }

    console.log('💾 Creating employee...');
    const employee = await Employee.create(employeeData);

    console.log(' Employee Created Successfully!');
    console.log('====================================');

    res.status(201).json({
      success: true,
      message: 'Employee created successfully',
      data: employee,
    });
  } catch (error) {
    console.error('====================================');
    console.error(' CREATE EMPLOYEE ERROR');
    console.error('====================================');
    console.error('Error:', error);
    
    if (error.name === 'ValidationError') {
      const validationErrors = Object.keys(error.errors).map(key => ({
        field: key,
        message: error.errors[key].message,
      }));
      
      return res.status(400).json({
        success: false,
        message: 'Validation failed',
        details: validationErrors
      });
    }
    
    if (error.code === 11000) {
      return res.status(400).json({
        success: false,
        message: 'Employee with this data already exists',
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
// UPDATE EMPLOYEE
// ============================================
// @desc    Update employee
// @route   PUT /api/employees/:id
// @access  Private
exports.updateEmployee = async (req, res) => {
  try {
    console.log('====================================');
    console.log('📝 UPDATE EMPLOYEE REQUEST');
    console.log('====================================');
    console.log('Employee ID:', req.params.id);
    console.log('Body Data:', req.body);
    console.log('File:', req.file ? req.file.filename : 'No new file');

    let employee = await Employee.findById(req.params.id);

    if (!employee) {
      return res.status(404).json({
        success: false,
        message: 'Employee not found',
      });
    }

    const updateData = { ...req.body };

    // 🔥 Handle file upload - IMPROVED
    if (req.file) {
      // Delete old photo if exists
      if (employee.photo && fs.existsSync(employee.photo)) {
        try {
          fs.unlinkSync(employee.photo);
          console.log('✅ Old photo deleted:', employee.photo);
        } catch (err) {
          console.warn('⚠️ Could not delete old photo:', err.message);
        }
      }
      updateData.photo = req.file.path;
      console.log('📸 New photo uploaded:', req.file.path);
    } else if (!req.body.photo) {
      // 🔥 If no new file and no existing photo path in body, keep old photo
      updateData.photo = employee.photo;
      console.log('📸 Keeping existing photo:', employee.photo);
    }

    // 🔥 Format data before saving
    if (updateData.contactNumber) {
      updateData.contactNumber = updateData.contactNumber.replace(/[\s\-+]/g, '').replace(/^91/, '');
    }
    if (updateData.alternateNumber) {
      updateData.alternateNumber = updateData.alternateNumber.replace(/[\s\-+]/g, '').replace(/^91/, '');
    }
    if (updateData.aadhaarNumber) {
      updateData.aadhaarNumber = updateData.aadhaarNumber.replace(/\s/g, '');
    }
    if (updateData.panNumber) {
      updateData.panNumber = updateData.panNumber.toUpperCase().replace(/\s/g, '');
    }

    // 🔥 Convert isStaff string to boolean if needed
    if (typeof updateData.isStaff === 'string') {
      updateData.isStaff = updateData.isStaff === 'Yes' || updateData.isStaff === 'true';
    }

    console.log('💾 Updating employee with data:', updateData);

    employee = await Employee.findByIdAndUpdate(req.params.id, updateData, {
      new: true,
      runValidators: true,
    });

    console.log('✅ Employee Updated Successfully!');
    console.log('====================================');

    res.status(200).json({
      success: true,
      message: 'Employee updated successfully',
      data: employee,
    });
  } catch (error) {
    console.error('====================================');
    console.error('❌ UPDATE EMPLOYEE ERROR');
    console.error('====================================');
    console.error('Error:', error);

    if (error.name === 'ValidationError') {
      const validationErrors = Object.keys(error.errors).map(key => ({
        field: key,
        message: error.errors[key].message,
      }));
      
      return res.status(400).json({
        success: false,
        message: 'Validation failed',
        details: validationErrors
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
// DELETE EMPLOYEE
// ============================================
// @desc    Delete employee
// @route   DELETE /api/employees/:id
// @access  Private
exports.deleteEmployee = async (req, res) => {
  try {
    const employee = await Employee.findById(req.params.id);

    if (!employee) {
      return res.status(404).json({
        success: false,
        message: 'Employee not found',
      });
    }

    // Delete photo file if exists
    if (employee.photo && fs.existsSync(employee.photo)) {
      fs.unlinkSync(employee.photo);
    }

    await Employee.findByIdAndDelete(req.params.id);

    res.status(200).json({
      success: true,
      message: 'Employee deleted successfully',
    });
  } catch (error) {
    console.error('Delete employee error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error',
      error: error.message,
    });
  }
};

// ============================================
// GET STAFF EMPLOYEES
// ============================================
// @desc    Get staff employees (for dropdown)
// @route   GET /api/employees/staff
// @access  Private
exports.getStaffEmployees = async (req, res) => {
  try {
    const staffEmployees = await Employee.find({ isStaff: true, isActive: true }).select(
      'firstName lastName employeeId'
    );

    res.status(200).json({
      success: true,
      data: staffEmployees,
    });
  } catch (error) {
    console.error('Get staff employees error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error',
      error: error.message,
    });
  }
};

// ============================================
// GET EMPLOYEE STATS
// ============================================
// @desc    Get employee stats (for dashboard)
// @route   GET /api/employees/stats
// @access  Private
exports.getEmployeeStats = async (req, res) => {
  try {
    console.log('📊 Fetching employee stats...');
    
    // Get total count
    const totalEmployees = await Employee.countDocuments();
    
    // Get active/inactive counts (if you have isActive field)
    const activeEmployees = await Employee.countDocuments({ isActive: true });
    const inactiveEmployees = await Employee.countDocuments({ isActive: false });
    
    // Get staff employees count
    const staffCount = await Employee.countDocuments({ isStaff: true });
    
    // Get employees by type
    const employeesByType = await Employee.aggregate([
      {
        $group: {
          _id: '$employeeType',
          count: { $sum: 1 },
        },
      },
    ]);

    console.log('✅ Employee stats:', {
      totalEmployees,
      activeEmployees,
      inactiveEmployees,
      staffCount
    });

    res.status(200).json({
      success: true,
      data: {
        totalEmployees,        // ✅ This is what dashboard needs!
        activeEmployees,
        inactiveEmployees,
        staffCount,
        employeesByType,
      },
    });
  } catch (error) {
    console.error('❌ Get employee stats error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error',
      error: error.message,
    });
  }
};




















