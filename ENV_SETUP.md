# Environment Variables Setup

Create a `.env` file in the root of the backend directory with the following variables:

```env
PORT=5000
MONGO_URI=mongodb+srv://<username>:<password>@cluster0.mongodb.net/dbname
JWT_SECRET=supersecretkey
NODE_ENV=development
FRONTEND_URL=http://localhost:8080
```

## Instructions:

1. Copy the example above
2. Replace `<username>` and `<password>` with your MongoDB Atlas credentials
3. Replace `dbname` with your database name
4. Change `JWT_SECRET` to a strong, random secret key (for production)
5. Adjust `FRONTEND_URL` to match your frontend application URL
6. Save the file as `.env` (not `.env.example`)

## Security Note:

- Never commit the `.env` file to version control
- The `.env` file is already included in `.gitignore`
- Use strong, unique secrets for production environments

