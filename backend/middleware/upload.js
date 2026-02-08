// middleware/upload.js - Extended Upload Middleware

const multer = require('multer');
const path = require('path');

// File type validation helper
const checkFileType = (file, allowedTypes, cb) => {
  const isValidType = allowedTypes.includes(file.mimetype);
  const extname = path.extname(file.originalname).toLowerCase();
  
  if (isValidType) {
    return cb(null, true);
  } else {
    cb(new Error(`Invalid file type. Allowed types: ${allowedTypes.join(', ')}`));
  }
};

// Generic upload error handler
exports.handleUploadError = (err, req, res, next) => {
  if (err instanceof multer.MulterError) {
    if (err.code === 'LIMIT_FILE_SIZE') {
      return res.status(400).json({
        success: false,
        message: 'File size too large. Maximum size is 5MB',
      });
    }
    if (err.code === 'LIMIT_FILE_COUNT') {
      return res.status(400).json({
        success: false,
        message: 'Too many files uploaded',
      });
    }
    if (err.code === 'LIMIT_UNEXPECTED_FILE') {
      return res.status(400).json({
        success: false,
        message: 'Unexpected field in file upload',
      });
    }
    return res.status(400).json({
      success: false,
      message: `File upload error: ${err.message}`,
    });
  }

  if (err) {
    return res.status(400).json({
      success: false,
      message: err.message || 'File upload failed',
    });
  }

  next();
};

// Validate uploaded file exists
exports.validateFileUpload = (fieldName) => {
  return (req, res, next) => {
    if (!req.file && !req.files) {
      return res.status(400).json({
        success: false,
        message: `Please upload a file for ${fieldName}`,
      });
    }
    next();
  };
};

// Optional file upload (doesn't fail if no file)
exports.optionalFileUpload = (req, res, next) => {
  // Continue even if no file uploaded
  next();
};

// Clean up uploaded files on error
exports.cleanupOnError = (req, res, next) => {
  const originalSend = res.send;
  
  res.send = function (data) {
    // Check if response is an error
    if (res.statusCode >= 400 && req.file) {
      const fs = require('fs');
      
      // Delete uploaded file on error
      if (fs.existsSync(req.file.path)) {
        fs.unlinkSync(req.file.path);
        console.log('Cleaned up file on error:', req.file.path);
      }
    }
    
    originalSend.call(this, data);
  };
  
  next();
};