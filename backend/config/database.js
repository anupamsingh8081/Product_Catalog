const sqlite3 = require('sqlite3').verbose();
const path = require('path');
require('dotenv').config();

// Create database file path
const dbPath = path.join(__dirname, '..', 'database.sqlite');

// Create database connection
const db = new sqlite3.Database(dbPath, (err) => {
  if (err) {
    console.error('Error opening database:', err.message);
  } else {
    console.log('Connected to SQLite database');
  }
});

// Enable foreign keys
db.run('PRAGMA foreign_keys = ON');

// Promisify database methods for easier async/await usage
const promisify = (method) => {
  return (...args) => {
    return new Promise((resolve, reject) => {
      method.call(db, ...args, (err, result) => {
        if (err) reject(err);
        else resolve(result);
      });
    });
  };
};

// Create a pool-like interface for compatibility
const pool = {
  query: (sql, params = []) => {
    return new Promise((resolve, reject) => {
      if (sql.trim().toLowerCase().startsWith('select')) {
        db.all(sql, params, (err, rows) => {
          if (err) reject(err);
          else resolve({ rows });
        });
      } else {
        db.run(sql, params, function(err) {
          if (err) reject(err);
          else resolve({ 
            rows: [{ id: this.lastID, changes: this.changes }],
            rowCount: this.changes 
          });
        });
      }
    });
  },
  end: () => {
    return new Promise((resolve) => {
      db.close((err) => {
        if (err) console.error('Error closing database:', err);
        else console.log('Database connection closed');
        resolve();
      });
    });
  }
};

module.exports = pool;
