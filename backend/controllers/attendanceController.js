// controllers/attendanceController.js - FINAL (Based on Student Pattern)

const Attendance = require('../models/Attendance');
const Employee = require('../models/Employee');

// @desc    Create new attendance record
// @route   POST /api/attendance
// @access  Public (for now)
exports.createAttendance = async (req, res) => {
  try {
    console.log('====================================');
    console.log('📥 CREATE ATTENDANCE REQUEST');
    console.log('====================================');
    console.log('📝 Body Fields:', Object.keys(req.body));
    console.log('📝 Body Data:', req.body);
    console.log('====================================');

    const {
      employee,
      statusWork,
      permission,
      leave,
      inDate,
      inTime,
      outDate,
      outTime,
      comments,
    } = req.body;

    // Validate employee exists
    const employeeExists = await Employee.findById(employee);
    if (!employeeExists) {
      return res.status(404).json({
        success: false,
        message: 'Employee not found',
      });
    }

    // Build attendance data
    const attendanceData = {
      employee,
      employeeName: `${employeeExists.firstName} ${employeeExists.lastName}`,
      statusWork,
      permission: permission || 'No',
      leave: leave || 'No',
      inDate,
      inTime,
      outDate,
      outTime,
      comments,
    };

    // Add createdBy if user is authenticated
    if (req.user && req.user._id) {
      attendanceData.createdBy = req.user._id;
    }

    console.log('💾 Attempting to save attendance...');

    const attendance = await Attendance.create(attendanceData);

    console.log(' Attendance Created Successfully!');
    console.log('📄 Attendance ID:', attendance._id);
    console.log('====================================');

    res.status(201).json({
      success: true,
      message: 'Attendance recorded successfully',
      data: attendance,
    });
  } catch (error) {
    console.error('====================================');
    console.error(' CREATE ATTENDANCE ERROR');
    console.error('====================================');
    console.error('Error Type:', error.name);
    console.error('Error Message:', error.message);
    
    //  Handle Mongoose Validation Errors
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
    
    //  Handle Cast Errors (invalid ObjectId)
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
    
    //  Other Server Errors
    console.error('Full Error Object:', error);
    console.error('====================================');
    
    res.status(500).json({
      success: false,
      message: 'Server error while creating attendance',
      error: error.message,
    });
  }
};

// @desc    Get all attendance records with pagination and search
// @route   GET /api/attendance
// @access  Public (for now)
exports.getAllAttendance = async (req, res) => {
  try {
    const { page = 1, limit = 10, search = '' } = req.query;

    const query = search
      ? {
          $or: [
            { employeeName: { $regex: search, $options: 'i' } },
            { statusWork: { $regex: search, $options: 'i' } },
            { comments: { $regex: search, $options: 'i' } },
          ],
        }
      : {};

    const attendanceRecords = await Attendance.find(query)
      .populate('employee', 'firstName lastName employeeId email')
      .sort({ inDate: -1, createdAt: -1 })
      .limit(limit * 1)
      .skip((page - 1) * limit);

    const count = await Attendance.countDocuments(query);

    res.status(200).json({
      success: true,
      data: attendanceRecords,
      totalPages: Math.ceil(count / limit),
      currentPage: page,
      total: count,
      count: attendanceRecords.length,
    });
  } catch (error) {
    console.error('Get attendance error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error',
      error: error.message,
    });
  }
};

// @desc    Get single attendance record
// @route   GET /api/attendance/:id
// @access  Public (for now)
exports.getAttendanceById = async (req, res) => {
  try {
    const attendance = await Attendance.findById(req.params.id)
      .populate('employee', 'firstName lastName employeeId email contactNumber')
      .populate('createdBy', 'username email');

    if (!attendance) {
      return res.status(404).json({
        success: false,
        message: 'Attendance record not found',
      });
    }

    res.status(200).json({
      success: true,
      data: attendance,
    });
  } catch (error) {
    console.error('Get attendance error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error',
      error: error.message,
    });
  }
};

// @desc    Update attendance record
// @route   PUT /api/attendance/:id
// @access  Public (for now)
exports.updateAttendance = async (req, res) => {
  try {
    let attendance = await Attendance.findById(req.params.id);

    if (!attendance) {
      return res.status(404).json({
        success: false,
        message: 'Attendance record not found',
      });
    }

    // If employee is being changed, validate and update employee name
    if (req.body.employee && req.body.employee !== attendance.employee.toString()) {
      const employeeExists = await Employee.findById(req.body.employee);
      if (!employeeExists) {
        return res.status(404).json({
          success: false,
          message: 'Employee not found',
        });
      }
      req.body.employeeName = `${employeeExists.firstName} ${employeeExists.lastName}`;
    }

    attendance = await Attendance.findByIdAndUpdate(
      req.params.id,
      req.body,
      {
        new: true,
        runValidators: true,
      }
    ).populate('employee', 'firstName lastName employeeId');

    res.status(200).json({
      success: true,
      message: 'Attendance updated successfully',
      data: attendance,
    });
  } catch (error) {
    console.error('Update attendance error:', error);
    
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

// @desc    Delete attendance record
// @route   DELETE /api/attendance/:id
// @access  Public (for now)
exports.deleteAttendance = async (req, res) => {
  try {
    const attendance = await Attendance.findById(req.params.id);

    if (!attendance) {
      return res.status(404).json({
        success: false,
        message: 'Attendance record not found',
      });
    }

    await Attendance.findByIdAndDelete(req.params.id);

    res.status(200).json({
      success: true,
      message: 'Attendance record deleted successfully',
    });
  } catch (error) {
    console.error('Delete attendance error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error',
      error: error.message,
    });
  }
};

// @desc    Get attendance by employee
// @route   GET /api/attendance/employee/:employeeId
// @access  Public (for now)
exports.getAttendanceByEmployee = async (req, res) => {
  try {
    const { employeeId } = req.params;
    const { page = 1, limit = 10 } = req.query;

    const attendanceRecords = await Attendance.find({ employee: employeeId })
      .sort({ inDate: -1 })
      .limit(limit * 1)
      .skip((page - 1) * limit);

    const count = await Attendance.countDocuments({ employee: employeeId });

    res.status(200).json({
      success: true,
      data: attendanceRecords,
      totalPages: Math.ceil(count / limit),
      currentPage: page,
      total: count,
      count: attendanceRecords.length,
    });
  } catch (error) {
    console.error('Get employee attendance error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error',
      error: error.message,
    });
  }
};

// @desc    Get attendance statistics
// @route   GET /api/attendance/stats
// @access  Public (for now)
exports.getAttendanceStats = async (req, res) => {
  try {
    const { startDate, endDate } = req.query;
    
    let dateFilter = {};
    if (startDate && endDate) {
      dateFilter = {
        inDate: {
          $gte: new Date(startDate),
          $lte: new Date(endDate),
        },
      };
    }

    const stats = await Attendance.aggregate([
      { $match: dateFilter },
      {
        $group: {
          _id: '$statusWork',
          count: { $sum: 1 },
        },
      },
    ]);

    const totalRecords = await Attendance.countDocuments(dateFilter);

    res.status(200).json({
      success: true,
      data: {
        totalRecords,
        statusBreakdown: stats,
      },
    });
  } catch (error) {
    console.error('Get attendance stats error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error',
      error: error.message,
    });
  }
};