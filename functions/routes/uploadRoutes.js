const express = require('express');
const router = express.Router();
const multer = require('multer');
const upload = require('../middleware/upload');

// Upload image endpoint - now uses Firebase Storage
router.post('/upload', async (req, res, next) => {
  upload.uploadImage(req, res, (err) => {
    if (err) {
      if (err instanceof multer.MulterError) {
        if (err.code === 'LIMIT_FILE_SIZE') {
          return res.status(400).json({ success: false, message: 'File too large. Maximum size is 5MB' });
        }
        return res.status(400).json({ success: false, message: err.message });
      }
      return res.status(400).json({ success: false, message: err.message });
    }
    next();
  });
}, async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ success: false, message: 'No image file provided' });
    }

    // Upload to Firebase Storage
    const uploadResult = await upload.uploadToFirebaseStorage(req.file, 'products');
    
    console.log('Image uploaded successfully to Firebase Storage:', uploadResult.fileName);
    res.json({
      success: true,
      filename: uploadResult.fileName,
      path: uploadResult.fileName,
      url: uploadResult.publicUrl // Public URL for mobile apps
    });
  } catch (error) {
    console.error('Error uploading image to Firebase Storage:', error);
    res.status(500).json({ success: false, message: 'Error uploading image', error: error.message });
  }
});

// Error handling middleware for multer errors (4 parameters required for error handlers)
router.use((error, req, res, next) => {
  if (error instanceof multer.MulterError) {
    if (error.code === 'LIMIT_FILE_SIZE') {
      return res.status(400).json({ success: false, message: 'File too large. Maximum size is 5MB' });
    }
    return res.status(400).json({ success: false, message: error.message });
  }
  if (error) {
    return res.status(400).json({ success: false, message: error.message });
  }
  next();
});

// Delete image endpoint - now uses Firebase Storage
router.delete('/delete/:filename', async (req, res) => {
  try {
    const { filename } = req.params;
    
    // Delete from Firebase Storage
    const deleted = await upload.deleteFromFirebaseStorage(filename);
    
    if (deleted) {
      res.json({ success: true, message: 'Image deleted successfully' });
    } else {
      res.status(404).json({ success: false, message: 'Image not found' });
    }
  } catch (error) {
    console.error('Error deleting image from Firebase Storage:', error);
    res.status(500).json({ success: false, message: 'Error deleting image', error: error.message });
  }
});

module.exports = router;

