const express = require('express');
const multer = require('multer');
const path = require('path');
const fs = require('fs');
const Product = require('../models/Product');
const { parseCSV } = require('../utils/csvParser');
const { validateSearchFilters } = require('../utils/validation');

const router = express.Router();

// Configure multer for file uploads
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    const uploadDir = 'uploads';
    if (!fs.existsSync(uploadDir)) {
      fs.mkdirSync(uploadDir);
    }
    cb(null, uploadDir);
  },
  filename: (req, file, cb) => {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
    cb(null, file.fieldname + '-' + uniqueSuffix + path.extname(file.originalname));
  }
});

const upload = multer({ 
  storage: storage,
  fileFilter: (req, file, cb) => {
    if (file.mimetype === 'text/csv' || path.extname(file.originalname).toLowerCase() === '.csv') {
      cb(null, true);
    } else {
      cb(new Error('Only CSV files are allowed'), false);
    }
  },
  limits: {
    fileSize: 5 * 1024 * 1024 // 5MB limit
  }
});

// POST /upload - Upload and parse CSV file
router.post('/upload', upload.single('file'), async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({
        success: false,
        message: 'No file uploaded'
      });
    }

    // Parse the CSV file
    const parseResult = await parseCSV(req.file.path);
    
    // Store valid products in database
    const storedProducts = [];
    const failedProducts = [];

    for (const product of parseResult.validProducts) {
      try {
        const savedProduct = await Product.create(product);
        storedProducts.push(savedProduct);
      } catch (error) {
        failedProducts.push({
          product,
          error: error.message
        });
      }
    }

    // Clean up uploaded file
    fs.unlinkSync(req.file.path);

    res.json({
      success: true,
      message: 'CSV processed successfully',
      summary: {
        totalRows: parseResult.totalRows,
        validRows: parseResult.validProducts.length,
        stored: storedProducts.length,
        failed: failedProducts.length + parseResult.invalidProducts.length
      },
      details: {
        storedProducts: storedProducts.map(p => ({ sku: p.sku, name: p.name })),
        failedProducts: [
          ...failedProducts.map(f => ({ sku: f.product.sku, error: f.error })),
          ...parseResult.invalidProducts.map(p => ({ 
            row: p.row, 
            sku: p.data.sku, 
            errors: p.errors 
          }))
        ]
      }
    });

  } catch (error) {
    console.error('Upload error:', error);
    
    // Clean up file if it exists
    if (req.file && fs.existsSync(req.file.path)) {
      fs.unlinkSync(req.file.path);
    }

    res.status(500).json({
      success: false,
      message: 'Error processing CSV file',
      error: error.message
    });
  }
});

// GET /products - List all products with pagination
router.get('/products', async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;

    if (page < 1 || limit < 1 || limit > 100) {
      return res.status(400).json({
        success: false,
        message: 'Invalid pagination parameters'
      });
    }

    const result = await Product.findAll(page, limit);

    res.json({
      success: true,
      data: result.products,
      pagination: {
        page: result.page,
        limit: result.limit,
        total: result.total,
        totalPages: result.totalPages
      }
    });

  } catch (error) {
    console.error('List products error:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching products',
      error: error.message
    });
  }
});

// GET /products/search - Search products with filters
router.get('/products/search', async (req, res) => {
  try {
    // Validate search filters
    const validation = validateSearchFilters(req.query);
    
    if (!validation.isValid) {
      return res.status(400).json({
        success: false,
        message: 'Invalid search parameters',
        errors: validation.errors
      });
    }

    const filters = validation.data;
    const products = await Product.search(filters);

    res.json({
      success: true,
      data: products,
      filters: {
        brand: filters.brand,
        color: filters.color,
        minPrice: filters.minPrice,
        maxPrice: filters.maxPrice
      },
      count: products.length
    });

  } catch (error) {
    console.error('Search products error:', error);
    res.status(500).json({
      success: false,
      message: 'Error searching products',
      error: error.message
    });
  }
});

module.exports = router;
