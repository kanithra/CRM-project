// controllers/billingController.js - CORRECTED VERSION

const Invoice = require('../models/Invoice');
const Customer = require('../models/Customer');
const { numberToWords, generateInvoiceNumber } = require('../utils/helpers');

// @desc    Get next invoice number
// @route   GET /api/billing/next-invoice-number
// @access  Private
exports.getNextInvoiceNumber = async (req, res) => {
  try {
    const { type } = req.query; // 'GST' or 'Non-GST'
    
    const prefix = type === 'Non-GST' ? 'EST' : 'INV';
    
    // Get last invoice of this type
    const lastInvoice = await Invoice.findOne({ invoiceType: type })
      .sort({ createdAt: -1 })
      .select('invoiceNo');
    
    const nextInvoiceNo = generateInvoiceNumber(
      prefix, 
      lastInvoice ? lastInvoice.invoiceNo : null
    );
    
    res.status(200).json({
      success: true,
      data: { invoiceNo: nextInvoiceNo },
    });
  } catch (error) {
    console.error(' Get next invoice number error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error',
      error: error.message,
    });
  }
};

// @desc    Create GST invoice
// @route   POST /api/billing/gst-invoice
// @access  Private
exports.createGSTInvoice = async (req, res) => {
  try {
    console.log('📥 Creating GST invoice...');
    console.log('Body:', req.body);

    const invoiceData = {
      ...req.body,
      invoiceType: 'GST',
    };

    //  Validate required fields
    if (!invoiceData.items || invoiceData.items.length === 0) {
      return res.status(400).json({
        success: false,
        message: 'At least one item is required',
      });
    }

    //  Calculate totals
    let subtotal = 0;
    invoiceData.items.forEach((item, index) => {
      item.sno = index + 1;
      item.price = item.qty * item.unitPrice;
      subtotal += item.price;
    });

    invoiceData.subtotal = subtotal;
    invoiceData.igst = subtotal * 0.18; // 18% GST
    invoiceData.total = subtotal + invoiceData.igst;

    //  Calculate total in words
    invoiceData.totalInWords = numberToWords(invoiceData.total);

    //  Check if invoice number already exists
    const existingInvoice = await Invoice.findOne({ invoiceNo: invoiceData.invoiceNo });
    if (existingInvoice) {
      return res.status(400).json({
        success: false,
        message: 'Invoice number already exists',
      });
    }

    const invoice = await Invoice.create(invoiceData);

    console.log(' GST invoice created successfully');

    res.status(201).json({
      success: true,
      message: 'GST invoice created successfully',
      data: invoice,
    });
  } catch (error) {
    console.error(' Create GST invoice error:', error);
    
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

// @desc    Create Non-GST invoice
// @route   POST /api/billing/non-gst-invoice
// @access  Private
exports.createNonGSTInvoice = async (req, res) => {
  try {
    console.log('📥 Creating Non-GST invoice...');
    console.log('Body:', req.body);

    const invoiceData = {
      ...req.body,
      invoiceType: 'Non-GST',
    };

    //  Validate required fields
    if (!invoiceData.items || invoiceData.items.length === 0) {
      return res.status(400).json({
        success: false,
        message: 'At least one item is required',
      });
    }

    //  Calculate totals
    let subtotal = 0;
    invoiceData.items.forEach((item, index) => {
      item.sno = index + 1;
      item.price = item.qty * item.unitPrice;
      subtotal += item.price;
    });

    invoiceData.subtotal = subtotal;
    invoiceData.igst = subtotal * 0.18; // 18% GST
    invoiceData.total = subtotal + invoiceData.igst;

    //  Calculate total in words
    invoiceData.totalInWords = numberToWords(invoiceData.total);

    //  Check if invoice number already exists
    const existingInvoice = await Invoice.findOne({ invoiceNo: invoiceData.invoiceNo });
    if (existingInvoice) {
      return res.status(400).json({
        success: false,
        message: 'Invoice number already exists',
      });
    }

    const invoice = await Invoice.create(invoiceData);

    console.log(' Non-GST invoice created successfully');

    res.status(201).json({
      success: true,
      message: 'Non-GST invoice created successfully',
      data: invoice,
    });
  } catch (error) {
    console.error(' Create Non-GST invoice error:', error);
    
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

// @desc    Get all invoices
// @route   GET /api/billing/invoices
// @access  Private
exports.getAllInvoices = async (req, res) => {
  try {
    const { page = 1, limit = 10, invoiceType, search = '' } = req.query;

    const query = {};
    
    if (invoiceType) {
      query.invoiceType = invoiceType;
    }
    
    if (search) {
      query.$or = [
        { invoiceNo: { $regex: search, $options: 'i' } },
        { clientName: { $regex: search, $options: 'i' } },
      ];
    }

    const invoices = await Invoice.find(query)
      .populate('clientId', 'clientName contactNumber')
      .sort({ createdAt: -1 })
      .limit(limit * 1)
      .skip((page - 1) * limit);

    const count = await Invoice.countDocuments(query);

    res.status(200).json({
      success: true,
      data: invoices,
      totalPages: Math.ceil(count / limit),
      currentPage: parseInt(page),
      total: count,
    });
  } catch (error) {
    console.error(' Get invoices error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error',
      error: error.message,
    });
  }
};

// @desc    Get invoice by ID
// @route   GET /api/billing/invoices/:id
// @access  Private
exports.getInvoiceById = async (req, res) => {
  try {
    const invoice = await Invoice.findById(req.params.id).populate(
      'clientId',
      'clientName contactNumber address'
    );

    if (!invoice) {
      return res.status(404).json({
        success: false,
        message: 'Invoice not found',
      });
    }

    res.status(200).json({
      success: true,
      data: invoice,
    });
  } catch (error) {
    console.error(' Get invoice error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error',
      error: error.message,
    });
  }
};

// @desc    Update invoice
// @route   PUT /api/billing/invoices/:id
// @access  Private
exports.updateInvoice = async (req, res) => {
  try {
    let invoice = await Invoice.findById(req.params.id);

    if (!invoice) {
      return res.status(404).json({
        success: false,
        message: 'Invoice not found',
      });
    }

    const updateData = { ...req.body };

    //  Recalculate if items changed
    if (updateData.items) {
      let subtotal = 0;
      updateData.items.forEach((item, index) => {
        item.sno = index + 1;
        item.price = item.qty * item.unitPrice;
        subtotal += item.price;
      });

      updateData.subtotal = subtotal;
      updateData.igst = subtotal * 0.18;
      updateData.total = subtotal + updateData.igst;
      updateData.totalInWords = numberToWords(updateData.total);
    }

    invoice = await Invoice.findByIdAndUpdate(req.params.id, updateData, {
      new: true,
      runValidators: true,
    });

    res.status(200).json({
      success: true,
      message: 'Invoice updated successfully',
      data: invoice,
    });
  } catch (error) {
    console.error(' Update invoice error:', error);
    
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

// @desc    Delete invoice
// @route   DELETE /api/billing/invoices/:id
// @access  Private
exports.deleteInvoice = async (req, res) => {
  try {
    const invoice = await Invoice.findById(req.params.id);

    if (!invoice) {
      return res.status(404).json({
        success: false,
        message: 'Invoice not found',
      });
    }

    await Invoice.findByIdAndDelete(req.params.id);

    res.status(200).json({
      success: true,
      message: 'Invoice deleted successfully',
    });
  } catch (error) {
    console.error(' Delete invoice error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error',
      error: error.message,
    });
  }
};