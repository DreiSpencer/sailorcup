// Product model structure for Firestore
// This is a reference/model structure for products

const productExample = {
  id: '', // Firestore document ID (auto-generated)
  name: '', // Product name (e.g., "Classic Milk Tea")
  description: '', // Product description
  price: 0, // Price in PHP
  image: '', // Base64 image string or image URL
  inStock: true, // Stock status (default: true)
  createdAt: new Date(),
  updatedAt: new Date(),
};

// Product schema reference for validation
const productSchema = {
  name: {
    type: 'string',
    required: true,
    minLength: 1,
    maxLength: 100,
  },
  description: {
    type: 'string',
    required: false,
    maxLength: 500,
  },
  price: {
    type: 'number',
    required: true,
    min: 0,
  },
  image: {
    type: 'string',
    required: true,
  },
  inStock: {
    type: 'boolean',
    default: true,
  },
};

module.exports = {
  productExample,
  productSchema,
};

