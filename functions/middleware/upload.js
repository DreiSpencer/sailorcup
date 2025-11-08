const multer = require('multer');
const admin = require('firebase-admin');
const { getStorage } = require('firebase-admin/storage');

// Configure multer to use memory storage (required for Firebase Storage)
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

// Upload single image to Firebase Storage
exports.uploadImage = upload.single('image');

// Upload image to Firebase Storage and return public URL
exports.uploadToFirebaseStorage = async (file, folder = 'products') => {
  if (!file) {
    throw new Error('No file provided');
  }

  const bucket = getStorage().bucket();
  const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
  const fileName = `${folder}/${uniqueSuffix}-${file.originalname}`;
  const fileBuffer = file.buffer;
  
  // Upload file to Firebase Storage
  const fileUpload = bucket.file(fileName);
  
  await fileUpload.save(fileBuffer, {
    metadata: {
      contentType: file.mimetype,
    },
  });

  // Make file publicly accessible
  await fileUpload.makePublic();

  // Get public URL
  const publicUrl = `https://storage.googleapis.com/${bucket.name}/${fileName}`;
  
  return {
    fileName: fileName,
    publicUrl: publicUrl,
    path: fileName
  };
};

// Delete image from Firebase Storage
exports.deleteFromFirebaseStorage = async (fileName) => {
  const bucket = getStorage().bucket();
  const file = bucket.file(fileName);
  
  try {
    await file.delete();
    return true;
  } catch (error) {
    console.error('Error deleting file from Firebase Storage:', error);
    return false;
  }
};
