const pool = require('../config/database');

class Product {
  static async createTable() {
    const query = `
      CREATE TABLE IF NOT EXISTS products (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        sku TEXT UNIQUE NOT NULL,
        name TEXT NOT NULL,
        brand TEXT NOT NULL,
        color TEXT,
        size TEXT,
        mrp REAL NOT NULL,
        price REAL NOT NULL,
        quantity INTEGER NOT NULL DEFAULT 0,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
      );
    `;
    
    try {
      await pool.query(query);
      console.log('Products table created successfully');
    } catch (error) {
      console.error('Error creating products table:', error);
      throw error;
    }
  }

  static async create(productData) {
    const query = `
      INSERT INTO products (sku, name, brand, color, size, mrp, price, quantity)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?)
    `;
    
    const values = [
      productData.sku,
      productData.name,
      productData.brand,
      productData.color,
      productData.size,
      productData.mrp,
      productData.price,
      productData.quantity
    ];

    try {
      const result = await pool.query(query, values);
      // Get the inserted product
      const insertedProduct = await this.findBySku(productData.sku);
      return insertedProduct;
    } catch (error) {
      if (error.message.includes('UNIQUE constraint failed')) {
        throw new Error('Product with this SKU already exists');
      }
      throw error;
    }
  }

  static async findAll(page = 1, limit = 10) {
    const offset = (page - 1) * limit;
    const query = `
      SELECT * FROM products 
      ORDER BY created_at DESC 
      LIMIT ? OFFSET ?
    `;
    
    const countQuery = 'SELECT COUNT(*) as count FROM products';
    
    try {
      const [result, countResult] = await Promise.all([
        pool.query(query, [limit, offset]),
        pool.query(countQuery)
      ]);
      
      return {
        products: result.rows,
        total: parseInt(countResult.rows[0].count),
        page,
        limit,
        totalPages: Math.ceil(countResult.rows[0].count / limit)
      };
    } catch (error) {
      throw error;
    }
  }

  static async search(filters = {}) {
    let query = 'SELECT * FROM products WHERE 1=1';
    const values = [];

    if (filters.brand) {
      query += ` AND brand LIKE ?`;
      values.push(`%${filters.brand}%`);
    }

    if (filters.color) {
      query += ` AND color LIKE ?`;
      values.push(`%${filters.color}%`);
    }

    if (filters.minPrice) {
      query += ` AND price >= ?`;
      values.push(filters.minPrice);
    }

    if (filters.maxPrice) {
      query += ` AND price <= ?`;
      values.push(filters.maxPrice);
    }

    query += ' ORDER BY created_at DESC';

    try {
      const result = await pool.query(query, values);
      return result.rows;
    } catch (error) {
      throw error;
    }
  }

  static async findBySku(sku) {
    const query = 'SELECT * FROM products WHERE sku = ?';
    
    try {
      const result = await pool.query(query, [sku]);
      return result.rows[0];
    } catch (error) {
      throw error;
    }
  }
}

module.exports = Product;
