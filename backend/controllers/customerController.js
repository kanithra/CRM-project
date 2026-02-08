// controllers/customerController.js - Customer Controller

const Customer = require('../models/Customer');
const Counter = require('../models/Counter');

// @desc    Get all customers with pagination and search
// @route   GET /api/customers
// @access  Private
exports.getAllCustomers = async (req, res) => {
  try {
    const { page = 1, limit = 10, search = '' } = req.query;

    const query = search
      ? {
          $or: [
            { clientName: { $regex: search, $options: 'i' } },
            { invoiceNumber: { $regex: search, $options: 'i' } },
            { contactNumber: { $regex: search, $options: 'i' } },
          ],
        }
      : {};

    const customers = await Customer.find(query)
      .sort({ createdAt: -1 })
      .limit(limit * 1)
      .skip((page - 1) * limit);

    const count = await Customer.countDocuments(query);

    res.status(200).json({
      success: true,
      data: customers,
      totalPages: Math.ceil(count / limit),
      currentPage: page,
      total: count,
    });
  } catch (error) {
    console.error('Get customers error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error',
      error: error.message,
    });
  }
};

// @desc    Get customer by ID
// @route   GET /api/customers/:id
// @access  Private
exports.getCustomerById = async (req, res) => {
  try {
    const customer = await Customer.findById(req.params.id);

    if (!customer) {
      return res.status(404).json({
        success: false,
        message: 'Customer not found',
      });
    }

    res.status(200).json({
      success: true,
      data: customer,
    });
  } catch (error) {
    console.error('Get customer error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error',
      error: error.message,
    });
  }
};
// exports.getNextInvoiceNumber = async (req, res) => {
//   try {
//     const year = new Date().getFullYear();
    
//     // Get next sequence from Counter
//     await Counter.getNextSequence('invoiceNumber', `INV${year}`, '');
    
//     const counter = await Counter.findOne({ name: 'invoiceNumber' });
//     const paddedSeq = String(counter.seq).padStart(3, '0');
//     const invoiceNumber = `INV${year}${paddedSeq}`;
    
//     console.log(' Next Invoice Number:', invoiceNumber);
    
//     res.status(200).json({
//       success: true,
//       data: invoiceNumber
//     });
//   } catch (error) {
//     console.error(' Get next invoice number error:', error);
//     res.status(500).json({
//       success: false,
//       message: 'Failed to generate invoice number',
//       error: error.message
//     });
//   }
// };

// @desc    Create new customer
// @route   POST /api/customers
// @access  Private
//  REPLACE ONLY createCustomer function:

// ✅ REPLACE createCustomer function:

// ✅ REPLACE COMPLETE FUNCTION:

exports.createCustomer = async (req, res) => {
  try {
    console.log('====================================');
    console.log('📥 CREATE CUSTOMER REQUEST');
    console.log('====================================');
    console.log('📝 Request Body:', req.body);
    
    const customerData = { ...req.body };
    const year = new Date().getFullYear();

    // ============================================
    // HANDLE INVOICE NUMBER
    // ============================================
    
    if (!customerData.invoiceNumber || customerData.invoiceNumber.trim() === '') {
      console.log('⚠️ No invoice provided - generating automatically');
      
      // ✅ Get counter
      let counter = await Counter.findOne({ name: 'invoiceNumber' });
      
      if (!counter) {
        counter = await Counter.create({
          name: 'invoiceNumber',
          seq: 0,
          prefix: `INV${year}`,
          suffix: ''
        });
      }
      
      // ✅ INCREMENT counter HERE (only when creating customer)
      counter.seq += 1;
      await counter.save();
      
      const paddedSeq = String(counter.seq).padStart(3, '0');
      customerData.invoiceNumber = `INV${year}${paddedSeq}`;
      
      console.log('🆔 Auto-generated invoice:', customerData.invoiceNumber);
      console.log('📊 Counter NOW at:', counter.seq);
      
    } else {
      console.log('🆔 Manual invoice provided:', customerData.invoiceNumber);
      
      // ✅ Check duplicate
      const existingCustomer = await Customer.findOne({ 
        invoiceNumber: customerData.invoiceNumber 
      });
      
      if (existingCustomer) {
        console.error('❌ Duplicate invoice number:', customerData.invoiceNumber);
        return res.status(400).json({
          success: false,
          message: `Invoice number "${customerData.invoiceNumber}" already exists. Please use a different number.`,
        });
      }
      
      // ✅ Sync counter with manual invoice
      const invoiceNum = parseInt(customerData.invoiceNumber.replace(`INV${year}`, ''));
      
      let counter = await Counter.findOne({ name: 'invoiceNumber' });
      
      if (!counter) {
        counter = await Counter.create({
          name: 'invoiceNumber',
          seq: invoiceNum,
          prefix: `INV${year}`,
          suffix: ''
        });
        console.log('✅ Created counter at:', invoiceNum);
      } else if (invoiceNum > counter.seq) {
        counter.seq = invoiceNum;
        await counter.save();
        console.log('✅ Counter synced to:', invoiceNum);
      } else {
        console.log('✅ Counter already at or above:', counter.seq);
      }
    }
    
    // ============================================
    // CREATE CUSTOMER
    // ============================================
    
    console.log('💾 Creating customer with invoice:', customerData.invoiceNumber);
    
    const customer = await Customer.create(customerData);
    
    console.log('✅ CUSTOMER CREATED SUCCESSFULLY!');
    console.log('🆔 Invoice Number:', customer.invoiceNumber);
    console.log('📄 Customer Name:', customer.clientName);
    console.log('====================================');
    
    res.status(201).json({
      success: true,
      message: 'Customer created successfully',
      data: customer,
    });
    
  } catch (error) {
    console.error('====================================');
    console.error('❌ CREATE CUSTOMER ERROR');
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
      
      return res.status(400).json({
        success: false,
        message: 'Validation failed',
        details: validationErrors
      });
    }
    
    if (error.code === 11000) {
      const field = Object.keys(error.keyValue)[0];
      const value = error.keyValue[field];
      
      console.error('Duplicate:', field, '=', value);
      
      return res.status(400).json({
        success: false,
        message: `${field} "${value}" already exists`,
      });
    }
    
    console.error('Full Error:', error);
    console.error('====================================');
    
    res.status(500).json({
      success: false,
      message: 'Server error',
      error: error.message,
    });
  }
};


// @desc    Update customer
// @route   PUT /api/customers/:id
// @access  Private
exports.updateCustomer = async (req, res) => {
  try {
    let customer = await Customer.findById(req.params.id);

    if (!customer) {
      return res.status(404).json({
        success: false,
        message: 'Customer not found',
      });
    }

    customer = await Customer.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true,
    });

    res.status(200).json({
      success: true,
      message: 'Customer updated successfully',
      data: customer,
    });
  } catch (error) {
    console.error('Update customer error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error',
      error: error.message,
    });
  }
};

// @desc    Delete customer
// @route   DELETE /api/customers/:id
// @access  Private
exports.deleteCustomer = async (req, res) => {
  try {
    const customer = await Customer.findById(req.params.id);

    if (!customer) {
      return res.status(404).json({
        success: false,
        message: 'Customer not found',
      });
    }

    await Customer.findByIdAndDelete(req.params.id);

    res.status(200).json({
      success: true,
      message: 'Customer deleted successfully',
    });
  } catch (error) {
    console.error('Delete customer error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error',
      error: error.message,
    });
  }
};