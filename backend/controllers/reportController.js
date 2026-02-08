// controllers/reportController.js - CORRECTED VERSION

const Receipt = require('../models/Receipt');
const Student = require('../models/Student');
const Customer = require('../models/Customer');
const Employee = require('../models/Employee');
const Invoice = require('../models/Invoice');

//  Helper function to get month name
const getMonthName = (monthNumber) => {
  const months = [
    'January', 'February', 'March', 'April', 'May', 'June',
    'July', 'August', 'September', 'October', 'November', 'December'
  ];
  return months[monthNumber - 1];
};

// @desc    Get yearly reports
// @route   GET /api/reports/yearly
// @access  Private
exports.getYearlyReports = async (req, res) => {
  try {
    const { year = new Date().getFullYear() } = req.query;

    console.log('📊 Fetching yearly reports for:', year);

    const startDate = new Date(`${year}-01-01`);
    const endDate = new Date(`${year}-12-31`);
    endDate.setHours(23, 59, 59, 999);

    //  Total amount by students
    const studentCashIn = await Receipt.aggregate([
      {
        $match: {
          receiptType: 'student-cash-in',
          date: { $gte: startDate, $lte: endDate },
        },
      },
      {
        $group: {
          _id: null,
          total: { $sum: '$paidAmount' },
        },
      },
    ]);

    //  Total amount by customers
    const customerCashIn = await Receipt.aggregate([
      {
        $match: {
          receiptType: 'customer-cash-in',
          date: { $gte: startDate, $lte: endDate },
        },
      },
      {
        $group: {
          _id: null,
          total: { $sum: '$paidAmount' },
        },
      },
    ]);

    //  FIXED: Cash-out uses 'amount' field, not 'paidAmount'
    const cashOut = await Receipt.aggregate([
      {
        $match: {
          receiptType: 'cash-out',
          date: { $gte: startDate, $lte: endDate },
        },
      },
      {
        $group: {
          _id: null,
          total: { $sum: '$amount' }, //  Changed from paidAmount to amount
        },
      },
    ]);

    const totalAmountByStudents = studentCashIn[0]?.total || 0;
    const totalAmountByCustomers = customerCashIn[0]?.total || 0;
    const totalCashIn = totalAmountByStudents + totalAmountByCustomers;
    const totalCashOut = cashOut[0]?.total || 0;
    const netBalance = totalCashIn - totalCashOut; //  Added netBalance calculation

    console.log(' Yearly reports fetched successfully');

    res.status(200).json({
      success: true,
      year: parseInt(year),
      data: {
        totalAmountByStudents,
        totalAmountByCustomers,
        totalCashIn,
        totalCashOut,
        netBalance, //  Added
      },
    });
  } catch (error) {
    console.error(' Get yearly reports error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error',
      error: error.message,
    });
  }
};

// @desc    Get monthly breakdown
// @route   GET /api/reports/monthly
// @access  Private
exports.getMonthlyBreakdown = async (req, res) => {
  try {
    const { year = new Date().getFullYear() } = req.query;

    console.log('📊 Fetching monthly breakdown for:', year);

    const startDate = new Date(`${year}-01-01`);
    const endDate = new Date(`${year}-12-31`);
    endDate.setHours(23, 59, 59, 999);

    //  Get all receipts grouped by month and type
    const receiptsData = await Receipt.aggregate([
      {
        $match: {
          date: { $gte: startDate, $lte: endDate },
        },
      },
      {
        $group: {
          _id: {
            month: { $month: '$date' },
            type: '$receiptType',
          },
          //  Handle both paidAmount and amount fields
          total: {
            $sum: {
              $cond: [
                { $eq: ['$receiptType', 'cash-out'] },
                '$amount', // For cash-out, use amount
                '$paidAmount' // For cash-in, use paidAmount
              ]
            }
          },
        },
      },
      {
        $sort: { '_id.month': 1 },
      },
    ]);

    //  RESTRUCTURE DATA FOR FRONTEND
    const monthlyData = [];
    
    for (let month = 1; month <= 12; month++) {
      const monthName = getMonthName(month);
      
      // Find data for this month
      const studentData = receiptsData.find(
        d => d._id.month === month && d._id.type === 'student-cash-in'
      );
      const customerData = receiptsData.find(
        d => d._id.month === month && d._id.type === 'customer-cash-in'
      );
      const cashOutData = receiptsData.find(
        d => d._id.month === month && d._id.type === 'cash-out'
      );

      const students = studentData?.total || 0;
      const customers = customerData?.total || 0;
      const cashIn = students + customers;
      const cashOut = cashOutData?.total || 0;

      monthlyData.push({
        month: monthName,
        students,
        customers,
        cashIn,
        cashOut,
      });
    }

    console.log(' Monthly breakdown fetched successfully');

    res.status(200).json({
      success: true,
      year: parseInt(year),
      data: monthlyData,
    });
  } catch (error) {
    console.error(' Get monthly breakdown error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error',
      error: error.message,
    });
  }
};

// @desc    Export report (PDF/Excel)
// @route   GET /api/reports/export
// @access  Private
exports.exportReport = async (req, res) => {
  try {
    const { year = new Date().getFullYear(), format = 'pdf' } = req.query;

    console.log(`📊 Exporting ${format} report for year:`, year);

    const startDate = new Date(`${year}-01-01`);
    const endDate = new Date(`${year}-12-31`);
    endDate.setHours(23, 59, 59, 999);

    //  Get all receipts for the year
    const receipts = await Receipt.find({
      date: { $gte: startDate, $lte: endDate },
    }).sort({ date: 1 });

    //  Get summary data
    const studentCashIn = await Receipt.aggregate([
      {
        $match: {
          receiptType: 'student-cash-in',
          date: { $gte: startDate, $lte: endDate },
        },
      },
      {
        $group: {
          _id: null,
          total: { $sum: '$paidAmount' },
        },
      },
    ]);

    const customerCashIn = await Receipt.aggregate([
      {
        $match: {
          receiptType: 'customer-cash-in',
          date: { $gte: startDate, $lte: endDate },
        },
      },
      {
        $group: {
          _id: null,
          total: { $sum: '$paidAmount' },
        },
      },
    ]);

    const cashOut = await Receipt.aggregate([
      {
        $match: {
          receiptType: 'cash-out',
          date: { $gte: startDate, $lte: endDate },
        },
      },
      {
        $group: {
          _id: null,
          total: { $sum: '$amount' },
        },
      },
    ]);

    const reportData = {
      year: parseInt(year),
      summary: {
        totalAmountByStudents: studentCashIn[0]?.total || 0,
        totalAmountByCustomers: customerCashIn[0]?.total || 0,
        totalCashIn: (studentCashIn[0]?.total || 0) + (customerCashIn[0]?.total || 0),
        totalCashOut: cashOut[0]?.total || 0,
        netBalance: ((studentCashIn[0]?.total || 0) + (customerCashIn[0]?.total || 0)) - (cashOut[0]?.total || 0),
      },
      receipts,
    };

    //  For now, return JSON (PDF/Excel generation can be added later)
    // TODO: Use libraries like pdfkit, jsPDF, or exceljs for actual file generation
    res.status(200).json({
      success: true,
      message: `Report data ready for ${format.toUpperCase()} export`,
      format,
      data: reportData,
    });

    console.log(' Export data prepared successfully');

  } catch (error) {
    console.error(' Export report error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error',
      error: error.message,
    });
  }
};

// @desc    Get dashboard stats
// @route   GET /api/reports/dashboard-stats
// @access  Private
exports.getDashboardStats = async (req, res) => {
  try {
    console.log('📊 Fetching dashboard stats...');

    //  Count statistics
    const totalEmployees = await Employee.countDocuments();
    const totalStudents = await Student.countDocuments();
    const totalCustomers = await Customer.countDocuments();
    const totalInvoices = await Invoice.countDocuments();

    //  Year-wise students per course (for pie chart)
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
      {
        $sort: { count: -1 },
      },
    ]);

    //  Recent receipts (last 5)
    const recentReceipts = await Receipt.find()
      .sort({ createdAt: -1 })
      .limit(5)
      .select('receiptType date paidAmount amount studentName customerName');

    console.log(' Dashboard stats fetched successfully');

    res.status(200).json({
      success: true,
      data: {
        counts: {
          employees: totalEmployees,
          students: totalStudents,
          customers: totalCustomers,
          invoices: totalInvoices,
        },
        studentsByCourse,
        recentReceipts,
      },
    });
  } catch (error) {
    console.error(' Get dashboard stats error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error',
      error: error.message,
    });
  }
};