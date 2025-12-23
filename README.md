# Ledger Backend API

A complete, secure, and production-ready backend for a Money Management / Ledger System.

## Tech Stack

- **Node.js** - Runtime environment
- **Express.js** - Web framework
- **MongoDB** - Database with Mongoose ODM
- **JWT** - Authentication
- **bcryptjs** - Password hashing
- **Multer** - File upload handling
- **PDFKit** - PDF generation
- **Express Validator** - Input validation

## Features

- ✅ JWT-based authentication
- ✅ User management (Admin/Owner)
- ✅ Person management (CRUD)
- ✅ Transaction management (CRUD)
- ✅ Dashboard statistics (aggregations)
- ✅ Monthly statistics for charts
- ✅ PDF export for person ledgers
- ✅ Image upload for transaction receipts
- ✅ Pagination support
- ✅ Search functionality
- ✅ Date range filtering
- ✅ Comprehensive error handling
- ✅ Input validation
- ✅ Security best practices

## Project Structure

```
backend/
├── src/
│   ├── config/
│   │   ├── database.js      # MongoDB connection
│   │   └── multer.js        # File upload configuration
│   ├── controllers/
│   │   ├── authController.js
│   │   ├── personController.js
│   │   ├── transactionController.js
│   │   ├── dashboardController.js
│   │   └── exportController.js
│   ├── middlewares/
│   │   ├── auth.js          # JWT authentication
│   │   ├── errorHandler.js  # Error handling
│   │   └── validate.js      # Validation middleware
│   ├── models/
│   │   ├── User.js
│   │   ├── Person.js
│   │   └── Transaction.js
│   ├── routes/
│   │   ├── authRoutes.js
│   │   ├── personRoutes.js
│   │   ├── transactionRoutes.js
│   │   ├── dashboardRoutes.js
│   │   ├── exportRoutes.js
│   │   └── index.js
│   ├── utils/
│   │   ├── jwt.js           # JWT utilities
│   │   └── validators.js    # Validation rules
│   ├── app.js               # Express app configuration
│   └── server.js            # Server entry point
├── uploads/                 # Uploaded files directory
├── .env                     # Environment variables
├── .gitignore
├── package.json
└── README.md
```

## Installation

1. **Install dependencies:**
```bash
npm install
```

2. **Create `.env` file:**
```env
PORT=5000
MONGO_URI=mongodb+srv://<username>:<password>@cluster0.mongodb.net/dbname
JWT_SECRET=supersecretkey
NODE_ENV=development
FRONTEND_URL=http://localhost:5173
```

3. **Start the server:**
```bash
# Development (with nodemon)
npm run dev

# Production
npm start
```

## API Endpoints

### Authentication
- `POST /api/auth/login` - Login user
- `POST /api/auth/register` - Register new user
- `GET /api/auth/me` - Get current user (Protected)

### Persons
- `POST /api/persons` - Create person (Protected)
- `GET /api/persons` - Get all persons (Protected)
  - Query params: `search`, `page`, `limit`
- `GET /api/persons/:id` - Get person by ID (Protected)
- `PUT /api/persons/:id` - Update person (Protected)
- `DELETE /api/persons/:id` - Delete person (Protected)

### Transactions
- `POST /api/transactions` - Create transaction (Protected)
  - Body: `personId`, `amount`, `type`, `date`, `time`, `note`, `receiptImage` (file)
- `GET /api/transactions` - Get all transactions (Protected)
  - Query params: `personId`, `startDate`, `endDate`, `type`, `page`, `limit`
- `GET /api/transactions/:id` - Get transaction by ID (Protected)
- `DELETE /api/transactions/:id` - Delete transaction (Protected)

### Dashboard
- `GET /api/stats/summary` - Get summary statistics (Protected)
  - Query params: `startDate`, `endDate`
- `GET /api/stats/monthly` - Get monthly statistics (Protected)
  - Query params: `startDate`, `endDate`, `limit`

### Export
- `GET /api/export/person/:id` - Export person ledger as PDF (Protected)
  - Query params: `startDate`, `endDate`

## Authentication

All protected routes require a JWT token in the Authorization header:

```
Authorization: Bearer <token>
```

## Database Schema

### User
- `name` (String, required)
- `email` (String, required, unique)
- `password` (String, required, hashed)
- `role` (String: 'admin' | 'user')
- `avatar` (String, optional)
- `createdAt`, `updatedAt` (timestamps)

### Person
- `name` (String, required)
- `phone` (String, optional)
- `email` (String, optional)
- `address` (String, optional)
- `notes` (String, optional)
- `totalIn` (Number, default: 0)
- `totalOut` (Number, default: 0)
- `balance` (Number, default: 0)
- `userId` (ObjectId, required, ref: User)
- `createdAt`, `updatedAt` (timestamps)

### Transaction
- `personId` (ObjectId, required, ref: Person)
- `personName` (String, required)
- `amount` (Number, required)
- `type` (String: 'IN' | 'OUT', required)
- `date` (Date, required)
- `time` (String, required, format: HH:mm)
- `note` (String, optional)
- `receiptImage` (String, optional)
- `userId` (ObjectId, required, ref: User)
- `createdAt`, `updatedAt` (timestamps)

## Indexing Strategy

The database includes optimized indexes for:
- User email lookups
- Person searches (name, phone, email)
- Transaction queries (personId, date, type, userId)
- Compound indexes for common query patterns

## Security Features

- Password hashing with bcrypt (salt rounds: 12)
- JWT token-based authentication
- Protected routes middleware
- Input validation with express-validator
- Environment variable configuration
- CORS configuration
- Error handling without exposing sensitive information

## Performance Optimizations

- MongoDB aggregation pipelines for statistics
- Indexed database queries
- Pagination for large datasets
- Lean queries where appropriate
- Efficient date range queries

## Error Handling

All errors are handled centrally with appropriate HTTP status codes:
- 400: Bad Request (validation errors)
- 401: Unauthorized (authentication errors)
- 404: Not Found
- 500: Internal Server Error

## File Uploads

- Images stored in `uploads/` directory
- Supported formats: JPEG, JPG, PNG, GIF, WEBP
- Maximum file size: 5MB
- Files accessible at `/uploads/<filename>`

## Development

For development with auto-reload:
```bash
npm run dev
```

## Production

For production:
```bash
npm start
```

Make sure to set `NODE_ENV=production` in your production environment.

## License

ISC

