const csv = require('csv-parser');
const { validateProduct } = require('./validation');
const fs = require('fs');

const parseCSV = (filePath) => {
  return new Promise((resolve, reject) => {
    const results = [];
    const errors = [];
    let rowNumber = 0;

    fs.createReadStream(filePath)
      .pipe(csv())
      .on('data', (row) => {
        rowNumber++;
        
        // Convert string values to appropriate types
        const processedRow = {
          sku: row.sku?.trim(),
          name: row.name?.trim(),
          brand: row.brand?.trim(),
          color: row.color?.trim() || '',
          size: row.size?.trim() || '',
          mrp: parseFloat(row.mrp),
          price: parseFloat(row.price),
          quantity: parseInt(row.quantity)
        };

        // Validate the row
        const validation = validateProduct(processedRow);
        
        if (validation.isValid) {
          results.push(validation.data);
        } else {
          errors.push({
            row: rowNumber,
            data: processedRow,
            errors: validation.errors
          });
        }
      })
      .on('end', () => {
        resolve({
          validProducts: results,
          invalidProducts: errors,
          totalRows: rowNumber
        });
      })
      .on('error', (error) => {
        reject(error);
      });
  });
};

module.exports = { parseCSV };
