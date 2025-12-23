# Troubleshooting Guide

## MongoDB Authentication Error: "bad auth : authentication failed"

This error occurs when MongoDB cannot authenticate with the provided credentials. Here are the most common causes and solutions:

### 1. Check Your Connection String Format

Make sure your `.env` file has the correct format:

```env
MONGO_URI=mongodb+srv://username:password@cluster0.xxxxx.mongodb.net/dbname?retryWrites=true&w=majority
```

**Important Notes:**
- Replace `username` with your MongoDB Atlas username
- Replace `password` with your MongoDB Atlas password
- Replace `cluster0.xxxxx.mongodb.net` with your actual cluster URL
- Replace `dbname` with your database name
- **Password with special characters must be URL-encoded**

### 2. URL-Encode Your Password

If your password contains special characters, you MUST URL-encode them:

**Special Characters that need encoding:**
- `@` → `%40`
- `:` → `%3A`
- `/` → `%2F`
- `?` → `%3F`
- `#` → `%23`
- `[` → `%5B`
- `]` → `%5D`
- `&` → `%26`
- `=` → `%3D`
- `%` → `%25`
- `+` → `%2B`
- `$` → `%24`
- `,` → `%2C`
- `;` → `%3B`
- ` ` (space) → `%20`

**Example:**
If your password is `MyP@ssw0rd#123`, it should be:
```
MONGO_URI=mongodb+srv://username:MyP%40ssw0rd%23123@cluster0.xxxxx.mongodb.net/dbname
```

**Easy Solution:**
1. Go to MongoDB Atlas → Connect → Drivers
2. Copy the connection string from there (it's already encoded)
3. Replace `<password>` with your actual password (it handles encoding automatically)

### 3. Verify MongoDB Atlas Settings

#### Check Database User:
1. Go to MongoDB Atlas Dashboard
2. Navigate to: **Database Access** (left sidebar)
3. Verify your user exists and is active
4. Ensure the user has the correct password
5. If needed, click **Edit** to update the password

#### Check IP Whitelist:
1. Go to MongoDB Atlas Dashboard
2. Navigate to: **Network Access** (left sidebar)
3. Click **Add IP Address**
4. For development, you can temporarily allow all IPs: `0.0.0.0/0` (NOT recommended for production)
5. For production, add your specific IP address

#### Get Correct Connection String:
1. Go to MongoDB Atlas Dashboard
2. Click **Connect** on your cluster
3. Choose **Connect your application**
4. Copy the connection string
5. Replace `<password>` with your actual password
6. Replace `<dbname>` with your database name (e.g., `ledger`)

### 4. Test Connection String Format

Here's what a correct connection string looks like:

**MongoDB Atlas (Cloud):**
```env
MONGO_URI=mongodb+srv://myuser:mypassword@cluster0.abc123.mongodb.net/ledger?retryWrites=true&w=majority
```

**Local MongoDB:**
```env
MONGO_URI=mongodb://localhost:27017/ledger
```

### 5. Common Mistakes to Avoid

❌ **WRONG:**
```env
MONGO_URI=mongodb+srv://user:pass@cluster0.mongodb.net/dbname
# Missing cluster identifier
```

❌ **WRONG:**
```env
MONGO_URI=mongodb+srv://username:password@cluster0.xxxxx.mongodb.net
# Missing database name
```

❌ **WRONG:**
```env
MONGO_URI=mongodb+srv://username:pass@word@cluster0.xxxxx.mongodb.net/dbname
# Special characters not encoded
```

✅ **CORRECT:**
```env
MONGO_URI=mongodb+srv://username:password@cluster0.xxxxx.mongodb.net/ledger?retryWrites=true&w=majority
```

### 6. Step-by-Step Fix

1. **Get your connection string from MongoDB Atlas:**
   - Dashboard → Connect → Drivers → Copy connection string

2. **Update your `.env` file:**
   ```env
   MONGO_URI=<paste_connection_string_here>
   ```

3. **Replace placeholders:**
   - Replace `<password>` with your actual password
   - Replace `<dbname>` with your database name (e.g., `ledger`)

4. **Save the `.env` file**

5. **Restart your server:**
   ```bash
   npm run dev
   ```

### 7. Verify Your Setup

Check if your `.env` file is correctly formatted:

```env
PORT=5000
MONGO_URI=mongodb+srv://your-username:your-password@cluster0.xxxxx.mongodb.net/ledger?retryWrites=true&w=majority
JWT_SECRET=supersecretkey
NODE_ENV=development
FRONTEND_URL=http://localhost:5173
```

### 8. Still Having Issues?

1. **Double-check your username and password** in MongoDB Atlas
2. **Verify your IP is whitelisted** in Network Access
3. **Check if your cluster is running** in MongoDB Atlas
4. **Try creating a new database user** with a simple password (no special characters)
5. **Test with a local MongoDB** first to isolate the issue

### 9. Quick Test Script

You can test your connection string directly using MongoDB Compass or mongosh:

```bash
# Install MongoDB Shell (mongosh)
npm install -g mongosh

# Test connection
mongosh "mongodb+srv://username:password@cluster0.xxxxx.mongodb.net/ledger"
```

If this works, your connection string is correct. If not, the issue is with credentials or network access.

### 10. Alternative: Use Environment Variables in Code (Temporary Debug)

To see what connection string is being used (for debugging only), temporarily add:

```javascript
// In src/config/database.js - REMOVE AFTER DEBUGGING
console.log('Connecting to:', process.env.MONGO_URI?.replace(/\/\/([^:]+):([^@]+)@/, '//$1:***@'));
```

This will show your connection string with password masked.

---

## Other Common Errors

### Error: "MongoServerError: IP not whitelisted"
**Solution:** Add your IP address in MongoDB Atlas → Network Access

### Error: "MongooseServerSelectionError"
**Solution:** Check your internet connection and MongoDB Atlas cluster status

### Error: "MongooseError: The `uri` parameter is required"
**Solution:** Ensure `MONGO_URI` is set in your `.env` file

