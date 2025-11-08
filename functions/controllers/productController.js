const admin = require('firebase-admin');
const upload = require('../middleware/upload');

// Lazy initialization - get db only when needed
const getDb = () => {
  return admin.firestore();
};

// Helper function to delete image file from Firebase Storage
const deleteImageFile = async (filename) => {
  if (!filename || filename.startsWith('http') || filename.startsWith('data:')) {
    return; // Skip if it's a URL or base64
  }
  // If it's a Firebase Storage path (e.g., 'products/filename.jpg'), delete it
  if (filename.startsWith('products/') || filename.includes('/')) {
    try {
      await upload.deleteFromFirebaseStorage(filename);
    } catch (error) {
      console.error('Error deleting image file from Firebase Storage:', error);
    }
  }
};

const { productSchema } = require('../models/Product');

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

    const productData = {
      name: name.trim(),
      description: description ? description.trim() : '',
      price: Number(price),
      image: image.trim(),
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
      
      // Delete old image file if it exists and is different from new one
      const oldImage = productDoc.data().image;
      if (oldImage && oldImage !== image.trim() && !oldImage.startsWith('http') && !oldImage.startsWith('data:')) {
        await deleteImageFile(oldImage);
      }
      
      updateData.image = image.trim();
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

    // Delete associated image file from Firebase Storage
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

