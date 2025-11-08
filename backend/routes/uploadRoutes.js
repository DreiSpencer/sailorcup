const express = require('express');
const router = express.Router();
const multer = require('multer');
const upload = require('../middleware/upload');
const axios = require('axios');
const FormData = require('form-data');
const { Readable } = require('stream');

const X10_UPLOAD_URL = process.env.X10_UPLOAD_URL || 'https://sailor.x10.mx/upload-file.php';

router.post('/upload', (req, res, next) => {
  upload.uploadImage(req, res, (err) => {
    if (err) return res.status(400).json({ success: false, message: err.message });
    next();
  });
}, async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ success: false, message: 'No image file provided' });
    }

    const formData = new FormData();
    const stream = Readable.from(req.file.buffer);
    formData.append('image', stream, {
      filename: req.file.originalname || 'upload.png',
      contentType: req.file.mimetype || 'image/png'
    });
    formData.append('dir', 'drinks');

    const response = await axios.post(X10_UPLOAD_URL, formData, {
      headers: formData.getHeaders(),
      maxBodyLength: Infinity,
      maxContentLength: Infinity,
    });

    console.log('PHP Response:', response.data);
    res.json(response.data);

  } catch (error) {
    console.error('Error uploading image:', error.response?.data || error.message);
    res.status(500).json({
      success: false,
      message: error.response?.data?.message || 'Error uploading image',
      error: error.message,
    });
  }
});

module.exports = router;
