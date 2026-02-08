// config/cloudinary.js - Cloudinary Configuration (Optional Cloud Storage)

const cloudinary = require('cloudinary').v2;
const { CloudinaryStorage } = require('multer-storage-cloudinary');
const multer = require('multer');

// Configure Cloudinary
cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET,
});

// Test Cloudinary connection
const testCloudinaryConnection = async () => {
  try {
    await cloudinary.api.ping();
    console.log(' Cloudinary connected successfully');
  } catch (error) {
    console.error(' Cloudinary connection failed:', error.message);
  }
};

// Student image storage
const studentCloudinaryStorage = new CloudinaryStorage({
  cloudinary: cloudinary,
  params: {
    folder: 'students',
    allowed_formats: ['jpg', 'jpeg', 'png', 'gif', 'webp'],
    transformation: [{ width: 500, height: 500, crop: 'limit' }],
  },
});

// Employee photo storage
const employeeCloudinaryStorage = new CloudinaryStorage({
  cloudinary: cloudinary,
  params: {
    folder: 'employees',
    allowed_formats: ['jpg', 'jpeg', 'png', 'gif', 'webp'],
    transformation: [{ width: 500, height: 500, crop: 'limit' }],
  },
});

// Interview image storage
const interviewCloudinaryStorage = new CloudinaryStorage({
  cloudinary: cloudinary,
  params: {
    folder: 'interviews',
    allowed_formats: ['jpg', 'jpeg', 'png', 'gif', 'webp'],
    transformation: [{ width: 500, height: 500, crop: 'limit' }],
  },
});

// Multer upload with Cloudinary
const uploadStudentCloud = multer({
  storage: studentCloudinaryStorage,
  limits: { fileSize: 5 * 1024 * 1024 }, // 5MB
}).single('studentImage');

const uploadEmployeeCloud = multer({
  storage: employeeCloudinaryStorage,
  limits: { fileSize: 5 * 1024 * 1024 }, // 5MB
}).single('photo');

const uploadInterviewCloud = multer({
  storage: interviewCloudinaryStorage,
  limits: { fileSize: 5 * 1024 * 1024 }, // 5MB
}).single('uploadImage');

// Delete file from Cloudinary
const deleteFromCloudinary = async (publicId) => {
  try {
    const result = await cloudinary.uploader.destroy(publicId);
    return result;
  } catch (error) {
    console.error('Error deleting from Cloudinary:', error);
    throw error;
  }
};

module.exports = {
  cloudinary,
  testCloudinaryConnection,
  uploadStudentCloud,
  uploadEmployeeCloud,
  uploadInterviewCloud,
  deleteFromCloudinary,
};