// Import required modules
const express = require('express');
const fs = require('fs');
const path = require('path');

// Initialize Express app
const app = express();
const PORT = 3000;

// Middleware to parse JSON request bodies
app.use(express.json());

// Path to products.json file
const productsFilePath = path.join(__dirname, 'products.json');

// Helper function to read products from JSON file
const readProducts = () => {
  try {
    const data = fs.readFileSync(productsFilePath, 'utf8');
    return JSON.parse(data);
  } catch (error) {
    console.error('Error reading products file:', error);
    return [];
  }
};

// Helper function to write products to JSON file
const writeProducts = (products) => {
  try {
    fs.writeFileSync(productsFilePath, JSON.stringify(products, null, 2), 'utf8');
    return true;
  } catch (error) {
    console.error('Error writing to products file:', error);
    return false;
  }
};

// Root endpoint - Welcome message
app.get('/', (req, res) => {
  res.json({
    message: 'Welcome to Inventory Management System API',
    endpoints: {
      getProducts: 'GET /getProducts',
      addProduct: 'POST /addProduct',
      deleteProduct: 'DELETE /deleteProduct',
      updateProduct: 'PUT /updateProduct'
    }
  });
});

// GET endpoint - Display all products
// Endpoint: /getProducts
// Method: GET
app.get('/getProducts', (req, res) => {
  try {
    // Read products from JSON file
    const products = readProducts();
    
    // Send success response with all products
    res.status(200).json({
      success: true,
      count: products.length,
      data: products
    });
  } catch (error) {
    // Send error response if something goes wrong
    res.status(500).json({
      success: false,
      message: 'Error fetching products',
      error: error.message
    });
  }
});

// POST endpoint - Add a new product
// Endpoint: /addProduct
// Method: POST
// Body: { productId, productName, description, Stock }
app.post('/addProduct', (req, res) => {
  try {
    // Extract product details from request body
    const { productId, productName, description, Stock } = req.body;
    
    // Validate required fields
    if (!productId || !productName || !description || Stock === undefined) {
      return res.status(400).json({
        success: false,
        message: 'All fields are required: productId, productName, description, Stock'
      });
    }
    
    // Read existing products
    const products = readProducts();
    
    // Check if product with same ID already exists
    const existingProduct = products.find(p => p.productId === productId);
    if (existingProduct) {
      return res.status(409).json({
        success: false,
        message: `Product with ID ${productId} already exists`
      });
    }
    
    // Create new product object
    const newProduct = {
      productId,
      productName,
      description,
      Stock
    };
    
    // Add new product to array
    products.push(newProduct);
    
    // Write updated products array to file
    const writeSuccess = writeProducts(products);
    
    if (writeSuccess) {
      res.status(201).json({
        success: true,
        message: 'Product added successfully',
        data: newProduct
      });
    } else {
      res.status(500).json({
        success: false,
        message: 'Error saving product'
      });
    }
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error adding product',
      error: error.message
    });
  }
});

// DELETE endpoint - Delete a product by ID
// Endpoint: /deleteProduct
// Method: DELETE
// Body: { productId } or Params: /:productId
app.delete('/deleteProduct', (req, res) => {
  try {
    // Get productId from request body or query params
    const productId = req.body.productId || parseInt(req.query.productId);
    
    // Validate productId
    if (!productId) {
      return res.status(400).json({
        success: false,
        message: 'Product ID is required'
      });
    }
    
    // Read existing products
    const products = readProducts();
    
    // Find the index of product to delete
    const productIndex = products.findIndex(p => p.productId === productId);
    
    // Check if product exists
    if (productIndex === -1) {
      return res.status(404).json({
        success: false,
        message: `Product with ID ${productId} not found`
      });
    }
    
    // Store deleted product info
    const deletedProduct = products[productIndex];
    
    // Remove product from array
    products.splice(productIndex, 1);
    
    // Write updated products array to file
    const writeSuccess = writeProducts(products);
    
    if (writeSuccess) {
      res.status(200).json({
        success: true,
        message: 'Product deleted successfully',
        deletedProduct: deletedProduct
      });
    } else {
      res.status(500).json({
        success: false,
        message: 'Error deleting product'
      });
    }
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error deleting product',
      error: error.message
    });
  }
});

// PUT endpoint - Update a product
// Endpoint: /updateProduct
// Method: PUT
// Body: { productId, productName?, description?, Stock? }
app.put('/updateProduct', (req, res) => {
  try {
    // Get productId and update fields from request body
    const { productId, productName, description, Stock } = req.body;
    
    // Validate productId
    if (!productId) {
      return res.status(400).json({
        success: false,
        message: 'Product ID is required'
      });
    }
    
    // Read existing products
    const products = readProducts();
    
    // Find the product to update
    const productIndex = products.findIndex(p => p.productId === productId);
    
    // Check if product exists
    if (productIndex === -1) {
      return res.status(404).json({
        success: false,
        message: `Product with ID ${productId} not found`
      });
    }
    
    // Update product fields (only update provided fields)
    if (productName !== undefined) {
      products[productIndex].productName = productName;
    }
    if (description !== undefined) {
      products[productIndex].description = description;
    }
    if (Stock !== undefined) {
      products[productIndex].Stock = Stock;
    }
    
    // Write updated products array to file
    const writeSuccess = writeProducts(products);
    
    if (writeSuccess) {
      res.status(200).json({
        success: true,
        message: 'Product updated successfully',
        data: products[productIndex]
      });
    } else {
      res.status(500).json({
        success: false,
        message: 'Error updating product'
      });
    }
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error updating product',
      error: error.message
    });
  }
});

// Handle 404 - Route not found
app.use((req, res) => {
  res.status(404).json({
    success: false,
    message: 'Route not found'
  });
});

// Start the server
app.listen(PORT, () => {
  console.log(`✅ Server is running on http://localhost:${PORT}`);
  console.log(`📝 API Endpoints:`);
  console.log(`   GET    http://localhost:${PORT}/getProducts`);
  console.log(`   POST   http://localhost:${PORT}/addProduct`);
  console.log(`   DELETE http://localhost:${PORT}/deleteProduct`);
  console.log(`   PUT    http://localhost:${PORT}/updateProduct`);
});