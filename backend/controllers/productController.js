const admin = require('firebase-admin');
const upload = require('../middleware/upload');

// Lazy initialization - get db only when needed
const getDb = () => {
  return admin.firestore();
};

// Helper function to delete image file (images are stored on x10hosting)
const deleteImageFile = async (filename) => {
  // Since images are stored on x10hosting, deletion is handled there
  // This function is kept for compatibility but doesn't do anything
  if (!filename || filename.startsWith('http') || filename.startsWith('data:')) {
    return; // Skip if it's a URL
  }
  console.log('Delete requested for:', filename, '- handled on hosting server');
};

const { productSchema } = require('../models/Product');

// Base URL for x10hosting drinks directory
const x10BaseUrl = process.env.X10_BASE_URL || 'https://sailor.x10.mx/drinks';

// Convert filename to full x10hosting URL, or return URL if already absolute
function toX10Url(value) {
  if (!value) return value;
  const trimmed = String(value).trim();
  if (/^https?:\/\//i.test(trimmed)) return trimmed; // already absolute URL
  // treat as filename and build absolute path on x10
  const safe = trimmed.replace(/[^A-Za-z0-9._-]/g, '');
  return x10BaseUrl.replace(/\/$/, '') + '/' + safe;
}

// Get all products
exports.getAllProducts = async (req, res) => {
  try {
    const db = getDb();
    const productsSnapshot = await db.collection('products').orderBy('createdAt', 'desc').get();
    const products = [];
    
    productsSnapshot.forEach((doc) => {
      products.push({
        id: doc.id,
        ...doc.data(),
      });
    });

    res.json({ success: true, products });
  } catch (error) {
    console.error('Error fetching products:', error);
    res.status(500).json({ success: false, message: 'Error fetching products', error: error.message });
  }
};

// Get single product by ID
exports.getProductById = async (req, res) => {
  try {
    const db = getDb();
    const { id } = req.params;
    const productDoc = await db.collection('products').doc(id).get();

    if (!productDoc.exists) {
      return res.status(404).json({ success: false, message: 'Product not found' });
    }

    res.json({
      success: true,
      product: {
        id: productDoc.id,
        ...productDoc.data(),
      },
    });
  } catch (error) {
    console.error('Error fetching product:', error);
    res.status(500).json({ success: false, message: 'Error fetching product', error: error.message });
  }
};

// Create new product
exports.createProduct = async (req, res) => {
  try {
    const db = getDb();
    const { name, description, price, image, inStock } = req.body;

    // Validation
    if (!name || typeof name !== 'string' || name.trim().length === 0) {
      return res.status(400).json({ success: false, message: 'Product name is required' });
    }

    if (typeof price !== 'number' || price <= 0) {
      return res.status(400).json({ success: false, message: 'Valid price is required' });
    }

    if (!image || typeof image !== 'string' || image.trim().length === 0) {
      return res.status(400).json({ success: false, message: 'Product image is required' });
    }

    // Convert image to full x10hosting URL (if it's already a URL, keep it; otherwise convert filename)
    const finalImage = toX10Url(image.trim());

    const productData = {
      name: name.trim(),
      description: description ? description.trim() : '',
      price: Number(price),
      image: finalImage,
      inStock: inStock !== undefined ? Boolean(inStock) : true,
      createdAt: admin.firestore.FieldValue.serverTimestamp(),
      updatedAt: admin.firestore.FieldValue.serverTimestamp(),
    };

    const docRef = await db.collection('products').add(productData);

    res.status(201).json({
      success: true,
      message: 'Product created successfully',
      product: {
        id: docRef.id,
        ...productData,
      },
    });
  } catch (error) {
    console.error('Error creating product:', error);
    res.status(500).json({ success: false, message: 'Error creating product', error: error.message });
  }
};

// Update product
exports.updateProduct = async (req, res) => {
  try {
    const db = getDb();
    const { id } = req.params;
    const { name, description, price, image, inStock } = req.body;

    const productRef = db.collection('products').doc(id);
    const productDoc = await productRef.get();

    if (!productDoc.exists) {
      return res.status(404).json({ success: false, message: 'Product not found' });
    }

    // Build update object with only provided fields
    const updateData = {
      updatedAt: admin.firestore.FieldValue.serverTimestamp(),
    };

    if (name !== undefined) {
      if (typeof name !== 'string' || name.trim().length === 0) {
        return res.status(400).json({ success: false, message: 'Product name must be a non-empty string' });
      }
      updateData.name = name.trim();
    }

    if (description !== undefined) {
      // Allow empty string for description (it's optional)
      updateData.description = description !== null && description !== undefined ? description.trim() : '';
    }

    if (price !== undefined) {
      if (typeof price !== 'number' || price <= 0) {
        return res.status(400).json({ success: false, message: 'Price must be a positive number' });
      }
      updateData.price = Number(price);
    }

    if (image !== undefined) {
      if (typeof image !== 'string' || image.trim().length === 0) {
        return res.status(400).json({ success: false, message: 'Product image must be a non-empty string' });
      }
      
      // Convert image to full x10hosting URL (if it's already a URL, keep it; otherwise convert filename)
      const newImage = toX10Url(image.trim());
      
      // Delete old image file if it was different (deletion handled on hosting server)
      const oldImage = productDoc.data().image;
      if (oldImage && oldImage !== newImage && !oldImage.startsWith('http') && !oldImage.startsWith('data:')) {
        await deleteImageFile(oldImage);
      }
      
      updateData.image = newImage;
    }

    if (inStock !== undefined) {
      updateData.inStock = Boolean(inStock);
    }

    await productRef.update(updateData);

    const updatedDoc = await productRef.get();

    res.json({
      success: true,
      message: 'Product updated successfully',
      product: {
        id: updatedDoc.id,
        ...updatedDoc.data(),
      },
    });
  } catch (error) {
    console.error('Error updating product:', error);
    res.status(500).json({ success: false, message: 'Error updating product', error: error.message });
  }
};

// Delete product
exports.deleteProduct = async (req, res) => {
  try {
    const db = getDb();
    const { id } = req.params;
    const productRef = db.collection('products').doc(id);
    const productDoc = await productRef.get();

    if (!productDoc.exists) {
      return res.status(404).json({ success: false, message: 'Product not found' });
    }

    // Delete associated image file (deletion handled on hosting server)
    const productData = productDoc.data();
    if (productData.image) {
      await deleteImageFile(productData.image);
    }

    await productRef.delete();

    res.json({
      success: true,
      message: 'Product deleted successfully',
    });
  } catch (error) {
    console.error('Error deleting product:', error);
    res.status(500).json({ success: false, message: 'Error deleting product', error: error.message });
  }
};

// Toggle product stock status
exports.toggleStockStatus = async (req, res) => {
  try {
    const db = getDb();
    const { id } = req.params;
    const productRef = db.collection('products').doc(id);
    const productDoc = await productRef.get();

    if (!productDoc.exists) {
      return res.status(404).json({ success: false, message: 'Product not found' });
    }

    const currentStock = productDoc.data().inStock;
    const newStockStatus = !currentStock;

    await productRef.update({
      inStock: newStockStatus,
      updatedAt: admin.firestore.FieldValue.serverTimestamp(),
    });

    const updatedDoc = await productRef.get();

    res.json({
      success: true,
      message: `Product stock status updated to ${newStockStatus ? 'in stock' : 'out of stock'}`,
      product: {
        id: updatedDoc.id,
        ...updatedDoc.data(),
      },
    });
  } catch (error) {
    console.error('Error toggling stock status:', error);
    res.status(500).json({ success: false, message: 'Error updating stock status', error: error.message });
  }
};

