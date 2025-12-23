# Create First User

Since the backend requires authentication, you need to create a user first. You have two options:

## Option 1: Use the Register Endpoint (Recommended)

Make a POST request to create a user:

```bash
POST http://localhost:5000/api/auth/register
Content-Type: application/json

{
  "name": "Admin User",
  "email": "admin@ledger.com",
  "password": "admin123"
}
```

Or use curl:

```bash
curl -X POST http://localhost:5000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{"name":"Admin User","email":"admin@ledger.com","password":"admin123"}'
```

## Option 2: Create User via MongoDB

If you prefer to create the user directly in MongoDB:

1. Connect to your MongoDB database
2. Insert a user document:

```javascript
db.users.insertOne({
  name: "Admin User",
  email: "admin@ledger.com",
  password: "$2a$12$LQv3c1yqBWVHxkd0LHAkCOYz6TtxMQJqhN8/LewY5GyYqYqYqYqYq", // This is "admin123" hashed
  role: "admin",
  createdAt: new Date(),
  updatedAt: new Date()
})
```

**Note:** The password above is just an example. You should hash it properly using bcrypt.

## After Creating User

Once you have a user, you can login with:
- Email: `admin@ledger.com`
- Password: `admin123` (or whatever password you set)

The frontend login page will now authenticate against the real backend API.

