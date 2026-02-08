// controllers/interviewController.js - CORRECTED VERSION

const Interview = require('../models/Interview');
const fs = require('fs').promises;
const path = require('path');

// @desc    Get all interviews with pagination and search
// @route   GET /api/interviews
// @access  Private
exports.getAllInterviews = async (req, res) => {
  try {
    const { page = 1, limit = 10, search = '' } = req.query;

    const query = search
      ? {
          $or: [
            { interviewName: { $regex: search, $options: 'i' } },
            { email: { $regex: search, $options: 'i' } },
            { phoneNumber: { $regex: search, $options: 'i' } },
            { jobRole: { $regex: search, $options: 'i' } },
          ],
        }
      : {};

    const interviews = await Interview.find(query)
      .sort({ createdAt: -1 })
      .limit(limit * 1)
      .skip((page - 1) * limit);

    const count = await Interview.countDocuments(query);

    res.status(200).json({
      success: true,
      data: interviews,
      totalPages: Math.ceil(count / limit),
      currentPage: parseInt(page),
      total: count,
    });
  } catch (error) {
    console.error(' Get interviews error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error',
      error: error.message,
    });
  }
};

// @desc    Get interview by ID
// @route   GET /api/interviews/:id
// @access  Private
exports.getInterviewById = async (req, res) => {
  try {
    const interview = await Interview.findById(req.params.id)
      .populate('createdBy', 'username email');

    if (!interview) {
      return res.status(404).json({
        success: false,
        message: 'Interview not found',
      });
    }

    res.status(200).json({
      success: true,
      data: interview,
    });
  } catch (error) {
    console.error(' Get interview error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error',
      error: error.message,
    });
  }
};

// @desc    Schedule new interview
// @route   POST /api/interviews
// @access  Private
exports.scheduleInterview = async (req, res) => {
  try {
    console.log('📥 Scheduling interview...');
    console.log('Body:', req.body);
    console.log('File:', req.file);

    const interviewData = { ...req.body };

    //  Handle file upload
    if (req.file) {
      interviewData.uploadImage = req.file.path;
    }

    //  Add created by (if user auth exists)
    if (req.user) {
      interviewData.createdBy = req.user._id;
    }

    const interview = await Interview.create(interviewData);

    console.log(' Interview scheduled successfully');

    res.status(201).json({
      success: true,
      message: 'Interview scheduled successfully',
      data: interview,
    });
  } catch (error) {
    console.error(' Schedule interview error:', error);
    
    //  Delete uploaded file if validation fails
    if (req.file) {
      try {
        await fs.unlink(req.file.path);
      } catch (unlinkError) {
        console.error('Failed to delete file:', unlinkError);
      }
    }
    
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

// @desc    Update interview
// @route   PUT /api/interviews/:id
// @access  Private
exports.updateInterview = async (req, res) => {
  try {
    let interview = await Interview.findById(req.params.id);

    if (!interview) {
      return res.status(404).json({
        success: false,
        message: 'Interview not found',
      });
    }

    const updateData = { ...req.body };

    //  Handle file upload
    if (req.file) {
      //  FIXED: Use async file deletion
      if (interview.uploadImage) {
        try {
          await fs.unlink(interview.uploadImage);
          console.log(' Old image deleted');
        } catch (error) {
          console.error('⚠️ Failed to delete old image:', error);
          // Don't fail the update, just log
        }
      }
      updateData.uploadImage = req.file.path;
    }

    interview = await Interview.findByIdAndUpdate(
      req.params.id, 
      updateData, 
      {
        new: true,
        runValidators: true,
      }
    );

    res.status(200).json({
      success: true,
      message: 'Interview updated successfully',
      data: interview,
    });
  } catch (error) {
    console.error(' Update interview error:', error);
    
    //  Delete new uploaded file if update fails
    if (req.file) {
      try {
        await fs.unlink(req.file.path);
      } catch (unlinkError) {
        console.error('Failed to delete file:', unlinkError);
      }
    }
    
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

// @desc    Delete interview
// @route   DELETE /api/interviews/:id
// @access  Private
exports.deleteInterview = async (req, res) => {
  try {
    const interview = await Interview.findById(req.params.id);

    if (!interview) {
      return res.status(404).json({
        success: false,
        message: 'Interview not found',
      });
    }

    //  FIXED: Use async file deletion with error handling
    if (interview.uploadImage) {
      try {
        await fs.unlink(interview.uploadImage);
        console.log(' Image file deleted');
      } catch (error) {
        console.error('⚠️ Failed to delete image file:', error);
        // Don't fail the delete operation, just log
      }
    }

    await Interview.findByIdAndDelete(req.params.id);

    res.status(200).json({
      success: true,
      message: 'Interview deleted successfully',
    });
  } catch (error) {
    console.error(' Delete interview error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error',
      error: error.message,
    });
  }
};