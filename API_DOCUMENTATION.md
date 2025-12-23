# API Documentation

Complete API reference for the Ledger Backend System.

## Base URL

```
http://localhost:5000/api
```

## Authentication

Most endpoints require JWT authentication. Include the token in the Authorization header:

```
Authorization: Bearer <your_token_here>
```

---

## Authentication Endpoints

### POST /api/auth/login

Login user and receive JWT token.

**Request Body:**
```json
{
  "email": "admin@ledger.com",
  "password": "password123"
}
```

**Response (200):**
```json
{
  "success": true,
  "data": {
    "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
    "user": {
      "id": "507f1f77bcf86cd799439011",
      "name": "Admin User",
      "email": "admin@ledger.com",
      "role": "admin",
      "avatar": null
    }
  }
}
```

---

### POST /api/auth/register

Register a new user.

**Request Body:**
```json
{
  "name": "Admin User",
  "email": "admin@ledger.com",
  "password": "password123",
  "role": "admin"
}
```

**Response (201):** Same as login response

---

### GET /api/auth/me

Get current authenticated user.

**Headers:** `Authorization: Bearer <token>`

**Response (200):**
```json
{
  "success": true,
  "data": {
    "user": {
      "id": "507f1f77bcf86cd799439011",
      "name": "Admin User",
      "email": "admin@ledger.com",
      "role": "admin",
      "avatar": null
    }
  }
}
```

---

## Person Endpoints

### POST /api/persons

Create a new person.

**Headers:** `Authorization: Bearer <token>`

**Request Body:**
```json
{
  "name": "John Doe",
  "phone": "+1234567890",
  "email": "john@example.com",
  "address": "123 Main St",
  "notes": "Important client"
}
```

**Response (201):**
```json
{
  "success": true,
  "data": {
    "person": {
      "_id": "507f1f77bcf86cd799439011",
      "name": "John Doe",
      "phone": "+1234567890",
      "email": "john@example.com",
      "address": "123 Main St",
      "notes": "Important client",
      "totalIn": 0,
      "totalOut": 0,
      "balance": 0,
      "userId": "507f1f77bcf86cd799439012",
      "createdAt": "2024-01-01T00:00:00.000Z",
      "updatedAt": "2024-01-01T00:00:00.000Z"
    }
  }
}
```

---

### GET /api/persons

Get all persons for the authenticated user.

**Headers:** `Authorization: Bearer <token>`

**Query Parameters:**
- `search` (optional) - Search by name, phone, or email
- `page` (optional, default: 1) - Page number
- `limit` (optional, default: 50) - Items per page

**Example:** `/api/persons?search=john&page=1&limit=10`

**Response (200):**
```json
{
  "success": true,
  "data": {
    "persons": [...],
    "pagination": {
      "page": 1,
      "limit": 10,
      "total": 25,
      "pages": 3
    }
  }
}
```

---

### GET /api/persons/:id

Get a single person by ID.

**Headers:** `Authorization: Bearer <token>`

**Response (200):** Same structure as POST response

---

### PUT /api/persons/:id

Update a person.

**Headers:** `Authorization: Bearer <token>`

**Request Body:** Same as POST /api/persons

**Response (200):** Updated person object

---

### DELETE /api/persons/:id

Delete a person and all their transactions.

**Headers:** `Authorization: Bearer <token>`

**Response (200):**
```json
{
  "success": true,
  "message": "Person deleted successfully"
}
```

---

## Transaction Endpoints

### POST /api/transactions

Create a new transaction.

**Headers:** `Authorization: Bearer <token>`

**Request Body (multipart/form-data or JSON):**
```json
{
  "personId": "507f1f77bcf86cd799439011",
  "amount": 1000.50,
  "type": "IN",
  "date": "2024-01-15",
  "time": "14:30",
  "note": "Payment received",
  "receiptImage": "optional_file_upload"
}
```

**Note:** For file upload, use `multipart/form-data` and include `receiptImage` as a file field.

**Response (201):**
```json
{
  "success": true,
  "data": {
    "transaction": {
      "_id": "507f1f77bcf86cd799439013",
      "personId": "507f1f77bcf86cd799439011",
      "personName": "John Doe",
      "amount": 1000.50,
      "type": "IN",
      "date": "2024-01-15T00:00:00.000Z",
      "time": "14:30",
      "note": "Payment received",
      "receiptImage": "/uploads/receipt-123456789.jpg",
      "userId": "507f1f77bcf86cd799439012",
      "createdAt": "2024-01-15T14:30:00.000Z",
      "updatedAt": "2024-01-15T14:30:00.000Z"
    }
  }
}
```

---

### GET /api/transactions

Get all transactions.

**Headers:** `Authorization: Bearer <token>`

**Query Parameters:**
- `personId` (optional) - Filter by person ID
- `startDate` (optional) - Start date (ISO format)
- `endDate` (optional) - End date (ISO format)
- `type` (optional) - Filter by type: "IN" or "OUT"
- `page` (optional, default: 1) - Page number
- `limit` (optional, default: 50) - Items per page

**Example:** `/api/transactions?personId=507f1f77bcf86cd799439011&startDate=2024-01-01&endDate=2024-01-31&type=IN`

**Response (200):**
```json
{
  "success": true,
  "data": {
    "transactions": [...],
    "pagination": {
      "page": 1,
      "limit": 50,
      "total": 100,
      "pages": 2
    }
  }
}
```

---

### GET /api/transactions/:id

Get a single transaction by ID.

**Headers:** `Authorization: Bearer <token>`

**Response (200):** Transaction object with populated person data

---

### DELETE /api/transactions/:id

Delete a transaction.

**Headers:** `Authorization: Bearer <token>`

**Response (200):**
```json
{
  "success": true,
  "message": "Transaction deleted successfully"
}
```

---

## Dashboard Endpoints

### GET /api/stats/summary

Get dashboard summary statistics.

**Headers:** `Authorization: Bearer <token>`

**Query Parameters:**
- `startDate` (optional) - Start date for filtering (ISO format)
- `endDate` (optional) - End date for filtering (ISO format)

**Response (200):**
```json
{
  "success": true,
  "data": {
    "totalReceived": 50000.00,
    "totalTransferred": 30000.00,
    "netBalance": 20000.00,
    "totalTransactions": 150,
    "totalPersons": 25
  }
}
```

---

### GET /api/stats/monthly

Get monthly statistics for charts.

**Headers:** `Authorization: Bearer <token>`

**Query Parameters:**
- `startDate` (optional) - Start date (ISO format)
- `endDate` (optional) - End date (ISO format)
- `limit` (optional, default: 12) - Number of months

**Response (200):**
```json
{
  "success": true,
  "data": [
    {
      "month": "Jan 2024",
      "inflow": 10000.00,
      "outflow": 5000.00
    },
    {
      "month": "Feb 2024",
      "inflow": 15000.00,
      "outflow": 7000.00
    }
  ]
}
```

---

## Export Endpoints

### GET /api/export/person/:id

Export person ledger as PDF.

**Headers:** `Authorization: Bearer <token>`

**Query Parameters:**
- `startDate` (optional) - Start date for filtering (ISO format)
- `endDate` (optional) - End date for filtering (ISO format)

**Response (200):** PDF file download

**Content-Type:** `application/pdf`

**Content-Disposition:** `attachment; filename="ledger-{personName}-{timestamp}.pdf"`

---

## Error Responses

All endpoints may return error responses with the following structure:

```json
{
  "success": false,
  "error": "Error message here"
}
```

**Common Status Codes:**
- `400` - Bad Request (validation errors)
- `401` - Unauthorized (authentication required/invalid token)
- `404` - Not Found (resource doesn't exist)
- `500` - Internal Server Error

**Validation Errors (400):**
```json
{
  "success": false,
  "error": "Validation failed",
  "errors": [
    {
      "field": "email",
      "message": "Please provide a valid email address"
    }
  ]
}
```

---

## File Upload

When uploading receipt images:

1. Use `multipart/form-data` content type
2. Include `receiptImage` as a file field
3. Maximum file size: 5MB
4. Supported formats: JPEG, JPG, PNG, GIF, WEBP
5. Files are accessible at: `http://localhost:5000/uploads/<filename>`

---

## Pagination

Endpoints that support pagination return data in this format:

```json
{
  "success": true,
  "data": {
    "items": [...],
    "pagination": {
      "page": 1,
      "limit": 50,
      "total": 100,
      "pages": 2
    }
  }
}
```

---

## Date Formats

- **ISO 8601** format for dates: `2024-01-15` or `2024-01-15T00:00:00.000Z`
- **Time format**: `HH:mm` (24-hour format, e.g., `14:30`)

---

## Rate Limiting

Currently not implemented, but recommended for production.

---

## CORS

CORS is configured to allow requests from the frontend URL specified in `FRONTEND_URL` environment variable.

