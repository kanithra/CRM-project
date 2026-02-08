// controllers/receiptController.js - CORRECTED VERSION

const Receipt = require('../models/Receipt');
const Student = require('../models/Student');
const Customer = require('../models/Customer');

// @desc    Create customer cash in
// @route   POST /api/receipts/customer-cash-in
// @access  Private
exports.createCustomerCashIn = async (req, res) => {
  try {
    console.log('📥 Creating customer cash in...');
    console.log('Body:', req.body);

    const { 
      customerId, 
      customerName, 
      currentBalance, 
      paidAmount, 
      paymentType, 
      comments,
      date 
    } = req.body;

    //  Validate required fields
    if (!customerId || !customerName || !currentBalance || !paidAmount || !paymentType) {
      return res.status(400).json({
        success: false,
        message: 'Please provide all required fields',
      });
    }

    //  Validate customer exists
    const customer = await Customer.findById(customerId);
    if (!customer) {
      return res.status(404).json({
        success: false,
        message: 'Customer not found',
      });
    }

    //  Validate amounts
    if (parseFloat(paidAmount) <= 0) {
      return res.status(400).json({
        success: false,
        message: 'Paid amount must be greater than 0',
      });
    }

    if (parseFloat(paidAmount) > parseFloat(currentBalance)) {
      return res.status(400).json({
        success: false,
        message: 'Paid amount cannot exceed current balance',
      });
    }

    // Calculate remaining amount
    const remainingAmount = parseFloat(currentBalance) - parseFloat(paidAmount);

    //  Create receipt
    const receipt = await Receipt.create({
      receiptType: 'customer-cash-in',
      customerId,
      customerName,
      currentBalance: parseFloat(currentBalance),
      paidAmount: parseFloat(paidAmount),
      remainingAmount,
      paymentType,
      comments,
      date: date || Date.now(),
      createdBy: req.user?._id,
    });

    //  CORRECTED: Update customer balance properly
    const newPaidAmount = (customer.paidAmount || 0) + parseFloat(paidAmount);
    const newBalanceAmount = (customer.totalAmount || 0) - newPaidAmount;

    await Customer.findByIdAndUpdate(customerId, {
      paidAmount: newPaidAmount,
      balanceAmount: Math.max(0, newBalanceAmount),
    });

    console.log(' Customer cash in created successfully');

    res.status(201).json({
      success: true,
      message: 'Customer cash in recorded successfully',
      data: receipt,
    });
  } catch (error) {
    console.error(' Create customer cash in error:', error);
    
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

// @desc    Get customer cash in records
// @route   GET /api/receipts/customer-cash-in
// @access  Private
exports.getCustomerCashIn = async (req, res) => {
  try {
    const { page = 1, limit = 10, search = '' } = req.query;

    const query = {
      receiptType: 'customer-cash-in',
    };

    if (search) {
      query.customerName = { $regex: search, $options: 'i' };
    }

    const receipts = await Receipt.find(query)
      .populate('customerId', 'clientName invoiceNumber balanceAmount')
      .sort({ date: -1, createdAt: -1 })
      .limit(limit * 1)
      .skip((page - 1) * limit);

    const count = await Receipt.countDocuments(query);

    res.status(200).json({
      success: true,
      data: receipts,
      totalPages: Math.ceil(count / limit),
      currentPage: parseInt(page),
      total: count,
    });
  } catch (error) {
    console.error('Get customer cash in error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error',
      error: error.message,
    });
  }
};

// @desc    Create student cash in
// @route   POST /api/receipts/student-cash-in
// @access  Private
exports.createStudentCashIn = async (req, res) => {
  try {
    console.log('📥 Creating student cash in...');
    console.log('Body:', req.body);

    const { 
      studentId, 
      studentName, 
      currentBalance, 
      paidAmount, 
      paymentType, 
      comments,
      date 
    } = req.body;

    //  Validate required fields
    if (!studentId || !studentName || !currentBalance || !paidAmount || !paymentType) {
      return res.status(400).json({
        success: false,
        message: 'Please provide all required fields',
      });
    }

    //  Validate student exists
    const student = await Student.findById(studentId);
    if (!student) {
      return res.status(404).json({
        success: false,
        message: 'Student not found',
      });
    }

    //  Validate amounts
    if (parseFloat(paidAmount) <= 0) {
      return res.status(400).json({
        success: false,
        message: 'Paid amount must be greater than 0',
      });
    }

    if (parseFloat(paidAmount) > parseFloat(currentBalance)) {
      return res.status(400).json({
        success: false,
        message: 'Paid amount cannot exceed current balance',
      });
    }

    // Calculate remaining amount
    const remainingAmount = parseFloat(currentBalance) - parseFloat(paidAmount);

    //  Create receipt
    const receipt = await Receipt.create({
      receiptType: 'student-cash-in',
      studentId,
      studentName,
      currentBalance: parseFloat(currentBalance),
      paidAmount: parseFloat(paidAmount),
      remainingAmount,
      paymentType,
      comments,
      date: date || Date.now(),
      createdBy: req.user?._id,
    });

    //  CORRECTED: Update student balance properly
    const newPaidAmount = (student.paidAmount || 0) + parseFloat(paidAmount);
    const newRemainingAmount = (student.courseFee || 0) - newPaidAmount;

    await Student.findByIdAndUpdate(studentId, {
      paidAmount: newPaidAmount,
      remainingAmount: Math.max(0, newRemainingAmount),
    });

    console.log(' Student cash in created successfully');

    res.status(201).json({
      success: true,
      message: 'Student cash in recorded successfully',
      data: receipt,
    });
  } catch (error) {
    console.error(' Create student cash in error:', error);
    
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

// @desc    Get student cash in records
// @route   GET /api/receipts/student-cash-in
// @access  Private
exports.getStudentCashIn = async (req, res) => {
  try {
    const { page = 1, limit = 10, search = '' } = req.query;

    const query = {
      receiptType: 'student-cash-in',
    };

    if (search) {
      query.studentName = { $regex: search, $options: 'i' };
    }

    const receipts = await Receipt.find(query)
      .populate('studentId', 'firstName lastName studentId remainingAmount')
      .sort({ date: -1, createdAt: -1 })
      .limit(limit * 1)
      .skip((page - 1) * limit);

    const count = await Receipt.countDocuments(query);

    res.status(200).json({
      success: true,
      data: receipts,
      totalPages: Math.ceil(count / limit),
      currentPage: parseInt(page),
      total: count,
    });
  } catch (error) {
    console.error('Get student cash in error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error',
      error: error.message,
    });
  }
};

// @desc    Create cash out
// @route   POST /api/receipts/cash-out
// @access  Private
exports.createCashOut = async (req, res) => {
  try {
    console.log('📥 Creating cash out...');
    console.log('Body:', req.body);

    const {
      recipientName,
      recipientType,
      amount,
      paymentType,
      purpose,
      comments,
      date,
    } = req.body;

    //  Validate required fields
    if (!recipientName || !recipientType || !amount || !paymentType || !purpose) {
      return res.status(400).json({
        success: false,
        message: 'Please provide all required fields',
      });
    }

    //  Validate amount
    if (parseFloat(amount) <= 0) {
      return res.status(400).json({
        success: false,
        message: 'Amount must be greater than 0',
      });
    }

    const receipt = await Receipt.create({
      receiptType: 'cash-out',
      recipientName,
      recipientType,
      amount: parseFloat(amount),
      paymentType,
      purpose,
      comments,
      date: date || Date.now(),
      createdBy: req.user?._id,
    });

    console.log(' Cash out created successfully');

    res.status(201).json({
      success: true,
      message: 'Cash out recorded successfully',
      data: receipt,
    });
  } catch (error) {
    console.error(' Create cash out error:', error);
    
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

// @desc    Get cash out records
// @route   GET /api/receipts/cash-out
// @access  Private
exports.getCashOut = async (req, res) => {
  try {
    const { page = 1, limit = 10, search = '' } = req.query;

    const query = {
      receiptType: 'cash-out',
    };

    if (search) {
      query.$or = [
        { recipientName: { $regex: search, $options: 'i' } },
        { purpose: { $regex: search, $options: 'i' } },
        { recipientType: { $regex: search, $options: 'i' } },
      ];
    }

    const receipts = await Receipt.find(query)
      .sort({ date: -1, createdAt: -1 })
      .limit(limit * 1)
      .skip((page - 1) * limit);

    const count = await Receipt.countDocuments(query);

    res.status(200).json({
      success: true,
      data: receipts,
      totalPages: Math.ceil(count / limit),
      currentPage: parseInt(page),
      total: count,
    });
  } catch (error) {
    console.error('Get cash out error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error',
      error: error.message,
    });
  }
};

// @desc    Delete receipt
// @route   DELETE /api/receipts/:id
// @access  Private
exports.deleteReceipt = async (req, res) => {
  try {
    const receipt = await Receipt.findById(req.params.id);

    if (!receipt) {
      return res.status(404).json({
        success: false,
        message: 'Receipt not found',
      });
    }

    //  If cash-in, reverse the balance update
    if (receipt.receiptType === 'customer-cash-in' && receipt.customerId) {
      const customer = await Customer.findById(receipt.customerId);
      if (customer) {
        const newPaidAmount = Math.max(0, (customer.paidAmount || 0) - receipt.paidAmount);
        const newBalanceAmount = (customer.totalAmount || 0) - newPaidAmount;
        
        await Customer.findByIdAndUpdate(receipt.customerId, {
          paidAmount: newPaidAmount,
          balanceAmount: newBalanceAmount,
        });
      }
    }

    if (receipt.receiptType === 'student-cash-in' && receipt.studentId) {
      const student = await Student.findById(receipt.studentId);
      if (student) {
        const newPaidAmount = Math.max(0, (student.paidAmount || 0) - receipt.paidAmount);
        const newRemainingAmount = (student.courseFee || 0) - newPaidAmount;
        
        await Student.findByIdAndUpdate(receipt.studentId, {
          paidAmount: newPaidAmount,
          remainingAmount: newRemainingAmount,
        });
      }
    }

    await Receipt.findByIdAndDelete(req.params.id);

    res.status(200).json({
      success: true,
      message: 'Receipt deleted successfully',
    });
  } catch (error) {
    console.error('Delete receipt error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error',
      error: error.message,
    });
  }
};

// @desc    Get receipt by ID
// @route   GET /api/receipts/:id
// @access  Private
exports.getReceiptById = async (req, res) => {
  try {
    const receipt = await Receipt.findById(req.params.id)
      .populate('customerId', 'clientName invoiceNumber')
      .populate('studentId', 'firstName lastName studentId')
      .populate('createdBy', 'username email');

    if (!receipt) {
      return res.status(404).json({
        success: false,
        message: 'Receipt not found',
      });
    }

    res.status(200).json({
      success: true,
      data: receipt,
    });
  } catch (error) {
    console.error('Get receipt error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error',
      error: error.message,
    });
  }
};