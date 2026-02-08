// config/multer.js - File Upload Configuration using Multer

const multer = require('multer');
const path = require('path');
const fs = require('fs');

// Create upload directories if they don't exist
const createUploadDirs = () => {
  const dirs = [
    'uploads',
    'uploads/students',
    'uploads/employees',
    'uploads/interviews',
    'uploads/documents',
  ];

  dirs.forEach((dir) => {
    if (!fs.existsSync(dir)) {
      fs.mkdirSync(dir, { recursive: true });
      console.log(` Created directory: ${dir}`);
    }
  });
};

// Call this on server start
createUploadDirs();

// Storage configuration for students
const studentStorage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, 'uploads/students/');
  },
  filename: (req, file, cb) => {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1e9);
    const ext = path.extname(file.originalname);
    const filename = `student-${uniqueSuffix}${ext}`;
    cb(null, filename);
  },
});

// Storage configuration for employees
const employeeStorage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, 'uploads/employees/');
  },
  filename: (req, file, cb) => {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1e9);
    const ext = path.extname(file.originalname);
    const filename = `employee-${uniqueSuffix}${ext}`;
    cb(null, filename);
  },
});

// Storage configuration for interviews
const interviewStorage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, 'uploads/interviews/');
  },
  filename: (req, file, cb) => {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1e9);
    const ext = path.extname(file.originalname);
    const filename = `interview-${uniqueSuffix}${ext}`;
    cb(null, filename);
  },
});

// Storage configuration for documents (Aadhaar, PAN, etc.)
const documentStorage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, 'uploads/documents/');
  },
  filename: (req, file, cb) => {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1e9);
    const ext = path.extname(file.originalname);
    const filename = `doc-${uniqueSuffix}${ext}`;
    cb(null, filename);
  },
});

// File filter for images only
const imageFileFilter = (req, file, cb) => {
  const allowedTypes = ['image/jpeg', 'image/jpg', 'image/png', 'image/gif', 'image/webp'];

  if (allowedTypes.includes(file.mimetype)) {
    cb(null, true);
  } else {
    cb(
      new Error(
        'Invalid file type. Only JPEG, JPG, PNG, GIF, and WEBP images are allowed.'
      ),
      false
    );
  }
};

// File filter for documents (PDF, DOC, DOCX)
const documentFileFilter = (req, file, cb) => {
  const allowedTypes = [
    'application/pdf',
    'application/msword',
    'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
  ];

  if (allowedTypes.includes(file.mimetype)) {
    cb(null, true);
  } else {
    cb(new Error('Invalid file type. Only PDF, DOC, and DOCX files are allowed.'), false);
  }
};

// File filter for Excel/CSV (for bulk lead upload)
const excelFileFilter = (req, file, cb) => {
  const allowedTypes = [
    'application/vnd.ms-excel',
    'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
    'text/csv',
  ];

  if (allowedTypes.includes(file.mimetype)) {
    cb(null, true);
  } else {
    cb(new Error('Invalid file type. Only Excel and CSV files are allowed.'), false);
  }
};

// File size limit (5MB as per constants.js)
const fileSizeLimit = 5 * 1024 * 1024; // 5MB in bytes

// Multer upload configurations
const uploadStudent = multer({
  storage: studentStorage,
  fileFilter: imageFileFilter,
  limits: { fileSize: fileSizeLimit },
}).single('studentImage'); // Field name from frontend

const uploadEmployee = multer({
  storage: employeeStorage,
  fileFilter: imageFileFilter,
  limits: { fileSize: fileSizeLimit },
}).single('photo'); // Field name from frontend

const uploadInterview = multer({
  storage: interviewStorage,
  fileFilter: imageFileFilter,
  limits: { fileSize: fileSizeLimit },
}).single('uploadImage'); // Field name from frontend

const uploadDocument = multer({
  storage: documentStorage,
  fileFilter: documentFileFilter,
  limits: { fileSize: fileSizeLimit },
}).single('document');

const uploadExcel = multer({
  storage: multer.memoryStorage(), // Store in memory for parsing
  fileFilter: excelFileFilter,
  limits: { fileSize: fileSizeLimit },
}).single('file'); // Field name from frontend bulk upload

// Error handler middleware for multer errors
const handleMulterError = (err, req, res, next) => {
  if (err instanceof multer.MulterError) {
    if (err.code === 'LIMIT_FILE_SIZE') {
      return res.status(400).json({
        success: false,
        message: 'File size exceeds the maximum limit of 5MB',
      });
    }
    return res.status(400).json({
      success: false,
      message: `File upload error: ${err.message}`,
    });
  } else if (err) {
    return res.status(400).json({
      success: false,
      message: err.message || 'File upload failed',
    });
  }
  next();
};

module.exports = {
  uploadStudent,
  uploadEmployee,
  uploadInterview,
  uploadDocument,
  uploadExcel,
  handleMulterError,
};