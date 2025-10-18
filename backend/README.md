# CSV Product Management - Backend API

A Node.js backend service for managing product catalogs from CSV files with Express.js and SQLite.

## 🚀 Features

- **CSV Upload & Validation**: Parse and validate CSV files with detailed error reporting
- **Product Management**: CRUD operations for product data
- **Search & Filter**: Advanced filtering by brand, color, and price range
- **RESTful API**: Well-structured endpoints with proper error handling
- **SQLite Database**: Lightweight, file-based database (no setup required)
- **File Upload**: Multer-based file handling with size limits

## 📋 Requirements

- Node.js 18+
- npm or yarn

## 🛠️ Quick Start

1. **Install dependencies**
   ```bash
   npm install
   ```

2. **Set up environment variables (optional)**
   ```bash
   cp env.example .env
   ```
   
   Default configuration works out of the box:
   ```env
   PORT=8000
   NODE_ENV=development
   ```

3. **Start the development server**
   ```bash
   npm run dev
   ```

4. **Start the production server**
   ```bash
   npm start
   ```

The server will start on http://localhost:8000

## 🔌 API Endpoints

### Base URL
```
http://localhost:8000/api
```

### 1. Upload CSV File
```http
POST /upload
Content-Type: multipart/form-data
```

**Request:**
- File: CSV file (multipart/form-data, max 5MB)

**Response:**
```json
{
  "success": true,
  "message": "CSV processed successfully",
  "summary": {
    "totalRows": 20,
    "validRows": 18,
    "stored": 17,
    "failed": 3
  },
  "details": {
    "storedProducts": [
      {"sku": "TSHIRT-RED-001", "name": "Classic Cotton T-Shirt"}
    ],
    "failedProducts": [
      {"row": 5, "sku": "INVALID-SKU", "errors": ["Price must be less than or equal to MRP"]}
    ]
  }
}
```

### 2. List Products
```http
GET /products?page=1&limit=10
```

**Query Parameters:**
- `page` (optional): Page number (default: 1)
- `limit` (optional): Items per page (default: 10, max: 100)

**Response:**
```json
{
  "success": true,
  "data": [
    {
      "id": 1,
      "sku": "TSHIRT-RED-001",
      "name": "Classic Cotton T-Shirt",
      "brand": "StreamThreads",
      "color": "Red",
      "size": "M",
      "mrp": 799,
      "price": 499,
      "quantity": 20,
      "created_at": "2024-01-15T10:30:00Z"
    }
  ],
  "pagination": {
    "page": 1,
    "limit": 10,
    "total": 50,
    "totalPages": 5
  }
}
```

### 3. Search Products
```http
GET /products/search?brand=StreamThreads&color=Red&minPrice=500&maxPrice=2000
```

**Query Parameters:**
- `brand` (optional): Filter by brand (case-insensitive, partial match)
- `color` (optional): Filter by color (case-insensitive, partial match)
- `minPrice` (optional): Minimum price filter
- `maxPrice` (optional): Maximum price filter

**Response:**
```json
{
  "success": true,
  "data": [
    {
      "id": 1,
      "sku": "TSHIRT-RED-001",
      "name": "Classic Cotton T-Shirt",
      "brand": "StreamThreads",
      "color": "Red",
      "size": "M",
      "mrp": 799,
      "price": 499,
      "quantity": 20,
      "created_at": "2024-01-15T10:30:00Z"
    }
  ],
  "filters": {
    "brand": "StreamThreads",
    "color": "Red",
    "minPrice": 500,
    "maxPrice": 2000
  },
  "count": 1
}
```

## 📊 CSV Format

Your CSV file should contain the following columns:

| Column | Type | Required | Description |
|--------|------|----------|-------------|
| sku | String | Yes | Unique product code |
| name | String | Yes | Product title |
| brand | String | Yes | Product brand |
| color | String | No | Product color |
| size | String | No | Product size |
| mrp | Number | Yes | Maximum retail price |
| price | Number | Yes | Selling price (must be ≤ MRP) |
| quantity | Integer | Yes | Available quantity (must be ≥ 0) |

### Example CSV:
```csv
sku,name,brand,color,size,mrp,price,quantity
TSHIRT-RED-001,Classic Cotton T-Shirt,StreamThreads,Red,M,799,499,20
TSHIRT-BLK-002,Classic Cotton T-Shirt,StreamThreads,Black,L,799,549,12
```

## 📁 Project Structure

```
backend/
├── config/
│   └── database.js          # SQLite database configuration
├── models/
│   └── Product.js           # Product model with database operations
├── routes/
│   └── products.js          # API routes
├── utils/
│   ├── validation.js        # Data validation using Joi
│   └── csvParser.js         # CSV parsing and validation
├── uploads/                 # Temporary file storage
├── database.sqlite         # SQLite database file (auto-created)
├── package.json
├── server.js               # Main server file
└── README.md
```

## 🔧 Configuration

### Environment Variables

```env
PORT=8000                    # Server port
NODE_ENV=development         # Environment (development/production)
```

### Database

The application uses SQLite, which creates a `database.sqlite` file automatically. No additional setup is required.

## 🚨 Error Handling

The API includes comprehensive error handling:

- **Validation Errors**: Detailed field-level validation messages
- **File Upload Errors**: Clear feedback for file format and size issues
- **Database Errors**: Graceful handling of connection and query errors
- **API Errors**: Consistent error response format

## 🔒 Security Features

- File type validation for CSV uploads
- File size limits (5MB max)
- SQL injection prevention with parameterized queries
- CORS configuration

## 📈 Performance Features

- Database indexing for fast searches
- Pagination for large datasets
- Efficient CSV parsing with streaming
- Connection pooling (SQLite)

## 🆘 Troubleshooting

### Common Issues

1. **Port Already in Use**
   ```bash
   # Change port in .env file
   PORT=8001
   ```

2. **File Upload Issues**
   - Check file format (must be CSV)
   - Verify file size (max 5MB)
   - Ensure uploads directory exists

3. **Database Issues**
   - SQLite database is created automatically
   - Check if `database.sqlite` file exists
   - Ensure backend has write permissions

