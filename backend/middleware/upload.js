const multer = require('multer');
const path = require('path');

// Configure multer to use memory storage (no file saving needed)
const storage = multer.memoryStorage();

// File filter - only allow images
const fileFilter = (req, file, cb) => {
  if (file.mimetype.startsWith('image/')) {
    cb(null, true);
  } else {
    cb(new Error('Only image files are allowed'), false);
  }
};

const upload = multer({
  storage: storage,
  fileFilter: fileFilter,
  limits: {
    fileSize: 5 * 1024 * 1024 // 5MB limit
  }
});

// Upload single image middleware
exports.uploadImage = upload.single('image');

// Generate filename for image (files will be uploaded to x10hosting separately)
exports.generateFileName = (originalName) => {
  const ext = path.extname(originalName);
  const baseName = path.basename(originalName, ext);
  const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
  return `${baseName}-${uniqueSuffix}${ext}`;
};
