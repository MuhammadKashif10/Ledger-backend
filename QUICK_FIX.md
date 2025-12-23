# Quick Fix for MongoDB Authentication Error

## Immediate Steps to Fix

### Step 1: Get Your Connection String from MongoDB Atlas

1. Go to [MongoDB Atlas](https://www.mongodb.com/cloud/atlas)
2. Login to your account
3. Click **Connect** on your cluster
4. Choose **Drivers**
5. Copy the connection string (it looks like this):
   ```
   mongodb+srv://<username>:<password>@cluster0.xxxxx.mongodb.net/?retryWrites=true&w=majority
   ```

### Step 2: Update Your .env File

Open `backend/.env` and replace the `MONGO_URI` line with:

```env
MONGO_URI=mongodb+srv://<username>:<password>@cluster0.xxxxx.mongodb.net/ledger?retryWrites=true&w=majority
```

**Important:**
- Replace `<username>` with your MongoDB Atlas username
- Replace `<password>` with your MongoDB Atlas password
- Replace `cluster0.xxxxx.mongodb.net` with your actual cluster URL
- Add `/ledger` before the `?` (or use your preferred database name)

**Example:**
```env
MONGO_URI=mongodb+srv://admin:MyPassword123@cluster0.abc123.mongodb.net/ledger?retryWrites=true&w=majority
```

### Step 3: Handle Special Characters in Password

If your password has special characters like `@`, `#`, `%`, `&`, etc., you need to URL-encode them:

**Common encodings:**
- `@` → `%40`
- `#` → `%23`
- `%` → `%25`
- `&` → `%26`
- `+` → `%2B`
- ` ` (space) → `%20`

**Example:** If your password is `P@ss#123`, use `P%40ss%23123`

**Easier way:** Copy the connection string directly from MongoDB Atlas (Step 1) - it handles encoding automatically when you paste your password.

### Step 4: Verify Database User

1. In MongoDB Atlas, go to **Database Access** (left sidebar)
2. Find your user
3. Click **Edit**
4. Verify the password is correct
5. If needed, reset the password

### Step 5: Check IP Whitelist

1. In MongoDB Atlas, go to **Network Access** (left sidebar)
2. Click **Add IP Address**
3. For development, you can temporarily allow all: `0.0.0.0/0` (then click **Confirm**)
   - ⚠️ **Security Warning:** Only use this for development/testing!
4. For production, add your specific IP address

### Step 6: Restart Your Server

```bash
# Stop the server (Ctrl+C)
# Then restart
npm run dev
```

## Common Mistakes

❌ **Don't include angle brackets in your .env file:**
```env
# WRONG
MONGO_URI=mongodb+srv://<username>:<password>@cluster0.mongodb.net/ledger

# CORRECT
MONGO_URI=mongodb+srv://myusername:mypassword@cluster0.abc123.mongodb.net/ledger
```

❌ **Don't forget to add database name:**
```env
# WRONG (missing database name)
MONGO_URI=mongodb+srv://user:pass@cluster0.mongodb.net

# CORRECT
MONGO_URI=mongodb+srv://user:pass@cluster0.mongodb.net/ledger
```

## Test Your Connection String

You can test if your connection string works using MongoDB Compass or by creating a simple test:

1. Install MongoDB Compass (desktop app)
2. Paste your connection string
3. Click Connect
4. If it connects, your string is correct!

## Still Not Working?

If you're still getting the error after following these steps:

1. **Double-check your username and password** - They are case-sensitive!
2. **Try creating a new database user** with a simple password (no special characters)
3. **Verify your cluster is running** in MongoDB Atlas dashboard
4. **Check the error message** - The updated code will now show more helpful hints

