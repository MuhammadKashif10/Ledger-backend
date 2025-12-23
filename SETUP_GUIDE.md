# Backend Setup Guide

## Quick Start

### 1. Install Dependencies
```bash
cd backend
npm install
```

### 2. Configure Environment Variables

Create a `.env` file in the backend directory:

```env
PORT=5000
MONGO_URI=mongodb+srv://<username>:<password>@cluster0.mongodb.net/dbname
JWT_SECRET=supersecretkey
NODE_ENV=development
FRONTEND_URL=http://localhost:8080
```

**Important:** 
- Replace `<username>`, `<password>`, and `dbname` with your MongoDB credentials
- For production, use a strong random string for `JWT_SECRET`
- Adjust `FRONTEND_URL` to match your frontend application URL

### 3. Start the Server

**Development mode (with auto-reload):**
```bash
npm run dev
```

**Production mode:**
```bash
npm start
```

### 4. Verify Setup

The server should start on port 5000 (or your configured PORT). You can test it by visiting:
- `http://localhost:5000/health` - Should return a success message

## Creating Your First User

Use the register endpoint to create an admin user:

```bash
POST http://localhost:5000/api/auth/register
Content-Type: application/json

{
  "name": "Admin User",
  "email": "admin@ledger.com",
  "password": "admin123"
}
```

Or use the login endpoint with existing credentials:

```bash
POST http://localhost:5000/api/auth/login
Content-Type: application/json

{
  "email": "admin@ledger.com",
  "password": "admin123"
}
```

## API Testing

You can test the API using:
- **Postman** - Import the endpoints
- **cURL** - Command line testing
- **Frontend application** - Connect your React frontend

### Example API Call with Authentication

```bash
# 1. Login to get token
curl -X POST http://localhost:5000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"admin@ledger.com","password":"admin123"}'

# 2. Use token in subsequent requests
curl -X GET http://localhost:5000/api/persons \
  -H "Authorization: Bearer YOUR_TOKEN_HERE"
```

## Database Setup

### MongoDB Atlas (Cloud)

1. Create a free account at [MongoDB Atlas](https://www.mongodb.com/cloud/atlas)
2. Create a new cluster
3. Create a database user
4. Whitelist your IP address (or use 0.0.0.0/0 for development)
5. Get your connection string and update `MONGO_URI` in `.env`

### Local MongoDB

If running MongoDB locally:

```env
MONGO_URI=mongodb://localhost:27017/ledger_db
```

## File Uploads

- Uploaded images are stored in the `uploads/` directory
- Files are accessible at: `http://localhost:5000/uploads/<filename>`
- Maximum file size: 5MB
- Supported formats: JPEG, JPG, PNG, GIF, WEBP

## Common Issues

### MongoDB Connection Error
- Verify your `MONGO_URI` is correct
- Check if your IP is whitelisted (MongoDB Atlas)
- Ensure MongoDB service is running (local setup)

### Port Already in Use
- Change the `PORT` in `.env` file
- Or stop the process using port 5000

### JWT Secret Missing
- Ensure `JWT_SECRET` is set in `.env` file
- Use a strong, random string for production

## Production Deployment

1. Set `NODE_ENV=production` in `.env`
2. Use a strong `JWT_SECRET`
3. Configure proper CORS settings
4. Set up proper MongoDB connection string
5. Configure file storage (consider cloud storage for images)
6. Set up process manager (PM2, etc.)
7. Configure reverse proxy (Nginx, etc.)

## Support

For issues or questions, refer to the main README.md file.

