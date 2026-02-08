const Lead = require('../models/Lead');
const parseExcel = require('../utils/excelParser');
const { getDateRange } = require('../utils/dateFilters');
const XLSX = require('xlsx');

// @desc    Get all leads with pagination, search, and filters
// @route   GET /api/leads
// @access  Private
exports.getAllLeads = async (req, res) => {
  try {
    const { page = 1, limit = 10, search = '', dateFilter, startDate, endDate } = req.query;
    let query = {};

    // Search query
    if (search) {
      query.$or = [
        { name: { $regex: search, $options: 'i' } },
        { phoneNumber: { $regex: search, $options: 'i' } },
        { location: { $regex: search, $options: 'i' } },
        { course: { $regex: search, $options: 'i' } },
      ];
    }

    // Date filter
    if (dateFilter) {
      const dateRange = getDateRange(dateFilter);
      if (dateRange) {
        query.date = dateRange;
      }
    } else if (startDate && endDate) {
      query.date = {
        $gte: new Date(startDate),
        $lte: new Date(endDate),
      };
    }

    const leads = await Lead.find(query)
      .sort({ createdAt: -1 })
      .limit(limit * 1)
      .skip((page - 1) * limit);

    const count = await Lead.countDocuments(query);

    res.status(200).json({
      success: true,
      data: leads,
      totalPages: Math.ceil(count / limit),
      currentPage: page,
      total: count,
    });
  } catch (error) {
    console.error('Get leads error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error',
      error: error.message,
    });
  }
};

// @desc    Get single lead by ID
// @route   GET /api/leads/:id
// @access  Private
exports.getLeadById = async (req, res) => {
  try {
    console.log('📥 Fetching lead by ID:', req.params.id);
    
    const lead = await Lead.findById(req.params.id);
    
    if (!lead) {
      return res.status(404).json({
        success: false,
        message: 'Lead not found',
      });
    }

    console.log('✅ Lead found:', lead.name);
    
    res.status(200).json({
      success: true,
      data: lead,
    });
  } catch (error) {
    console.error('❌ Get lead by ID error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error',
      error: error.message,
    });
  }
};

// @desc    Create new lead
// @route   POST /api/leads
// @access  Private
exports.createLead = async (req, res) => {
  try {
    console.log('====================================');
    console.log('📥 CREATE LEAD REQUEST');
    console.log('====================================');
    console.log('📝 Body Data:', req.body);
    console.log('====================================');

    const lead = await Lead.create(req.body);

    console.log('✅ Lead Created Successfully!');
    console.log('📄 Lead ID:', lead._id);
    console.log('====================================');

    res.status(201).json({
      success: true,
      message: 'Lead created successfully',
      data: lead,
    });
  } catch (error) {
    console.error('====================================');
    console.error('❌ CREATE LEAD ERROR');
    console.error('====================================');
    console.error('Error Type:', error.name);
    console.error('Error Message:', error.message);
    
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
    
    if (error.code === 11000) {
      const duplicateField = Object.keys(error.keyValue)[0];
      const duplicateValue = error.keyValue[duplicateField];
      
      console.error('Duplicate Key Error:');
      console.error('Field:', duplicateField);
      console.error('Value:', duplicateValue);
      console.error('====================================');
      
      return res.status(400).json({
        success: false,
        message: `Lead with this ${duplicateField} already exists: ${duplicateValue}`,
        error: 'Duplicate entry',
        field: duplicateField
      });
    }
    
    console.error('Full Error:', error);
    console.error('====================================');
    
    res.status(500).json({
      success: false,
      message: 'Server error while creating lead',
      error: error.message,
    });
  }
};

// @desc    Update lead
// @route   PUT /api/leads/:id
// @access  Private
exports.updateLead = async (req, res) => {
  try {
    console.log('📝 Updating lead ID:', req.params.id);
    console.log('📝 Update data:', req.body);
    
    let lead = await Lead.findById(req.params.id);
    
    if (!lead) {
      return res.status(404).json({
        success: false,
        message: 'Lead not found',
      });
    }

    lead = await Lead.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true,
    });

    console.log('✅ Lead updated successfully');

    res.status(200).json({
      success: true,
      message: 'Lead updated successfully',
      data: lead,
    });
  } catch (error) {
    console.error('❌ Update lead error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error',
      error: error.message,
    });
  }
};

// @desc    Delete lead
// @route   DELETE /api/leads/:id
// @access  Private
exports.deleteLead = async (req, res) => {
  try {
    const lead = await Lead.findById(req.params.id);
    
    if (!lead) {
      return res.status(404).json({
        success: false,
        message: 'Lead not found',
      });
    }

    await Lead.findByIdAndDelete(req.params.id);

    res.status(200).json({
      success: true,
      message: 'Lead deleted successfully',
    });
  } catch (error) {
    console.error('❌ Delete lead error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error',
      error: error.message,
    });
  }
};

// @desc    Get rescheduled leads
// @route   GET /api/leads/rescheduled
// @access  Private
exports.getRescheduledLeads = async (req, res) => {
  try {
    const leads = await Lead.find({ isRescheduled: true }).sort({ rescheduledDate: -1 });
    
    res.status(200).json({
      success: true,
      data: leads,
      count: leads.length,
    });
  } catch (error) {
    console.error('❌ Get rescheduled leads error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error',
      error: error.message,
    });
  }
};

// @desc    Bulk upload leads from Excel/CSV
// @route   POST /api/leads/bulk-upload
// @access  Private
exports.bulkUploadLeads = async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({
        success: false,
        message: 'Please upload a file',
      });
    }
    
    const leadsData = await parseExcel(req.file.buffer);

    if (!leadsData || leadsData.length === 0) {
      return res.status(400).json({
        success: false,
        message: 'No valid data found in file',
      });
    }

    const createdLeads = await Lead.insertMany(leadsData);

    res.status(201).json({
      success: true,
      message: `${createdLeads.length} leads uploaded successfully`,
      data: createdLeads,
    });
  } catch (error) {
    console.error('❌ Bulk upload error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error during bulk upload',
      error: error.message,
    });
  }
};

// @desc    Export leads to Excel
// @route   GET /api/leads/export
// @access  Private
exports.exportLeads = async (req, res) => {
  try {
    console.log('📥 Excel file create panrom...');
    
    const leads = await Lead.find().sort({ date: -1 }).lean();
    
    const excelData = leads.map((lead, index) => ({
      '#': index + 1,
      'Date': new Date(lead.date).toLocaleDateString(),
      'Name': lead.name,
      'Qualification': lead.qualification,
      'Year of Passing': lead.yearOfPassing,
      'Phone Number': lead.phoneNumber,
      'Location': lead.location,
      'Following Updates': lead.followingUpdates,
      'Details Sent': lead.detailsSent,
      'Assigned To': lead.assignedTo,
      'Course': lead.course,
      'Source': lead.source,
    }));

    const wb = XLSX.utils.book_new();
    const ws = XLSX.utils.json_to_sheet(excelData);
    XLSX.utils.book_append_sheet(wb, ws, 'Leads');

    const buffer = XLSX.write(wb, { type: 'buffer', bookType: 'xlsx' });

    const filename = `leads_${new Date().toISOString().split('T')[0]}.xlsx`;
    res.setHeader('Content-Disposition', `attachment; filename="${filename}"`);
    res.setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
    
    res.send(buffer);
    
    console.log('✅ Excel file sent successfully');
    
  } catch (error) {
    console.error('❌ Excel export error:', error);
    res.status(500).json({
      success: false,
      message: 'Excel file create panna mudiyala',
      error: error.message,
    });
  }
};
