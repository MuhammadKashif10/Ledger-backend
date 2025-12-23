import mongoose from 'mongoose';

/**
 * MongoDB Database Connection
 * Uses MONGO_URI from environment variables
 */
const connectDB = async () => {
  try {
    // Validate MONGO_URI exists
    if (!process.env.MONGO_URI) {
      throw new Error('MONGO_URI is not defined in environment variables');
    }

    // Optional: Log connection attempt (mask password for security)
    const maskedURI = process.env.MONGO_URI.replace(
      /\/\/([^:]+):([^@]+)@/,
      '//$1:***@'
    );
    console.log(`🔄 Attempting to connect to MongoDB...`);
    console.log(`📍 Connection string: ${maskedURI}`);

    const conn = await mongoose.connect(process.env.MONGO_URI, {
      // Mongoose 6+ handles connection options automatically
      // Add connection options if needed for older versions or specific requirements
    });

    console.log(`✅ MongoDB Connected: ${conn.connection.host}`);
    console.log(`📊 Database: ${conn.connection.name}`);
  } catch (error) {
    console.error(`❌ Error connecting to MongoDB: ${error.message}`);
    
    // Provide helpful error messages
    if (error.message.includes('authentication failed') || error.message.includes('bad auth')) {
      console.error('\n💡 Authentication Error Tips:');
      console.error('   1. Check your username and password in .env file');
      console.error('   2. Ensure password is URL-encoded if it contains special characters');
      console.error('   3. Verify the user exists in MongoDB Atlas → Database Access');
      console.error('   4. Check your IP is whitelisted in MongoDB Atlas → Network Access');
    } else if (error.message.includes('MONGO_URI is not defined')) {
      console.error('\n💡 Missing Environment Variable:');
      console.error('   1. Create a .env file in the backend directory');
      console.error('   2. Add: MONGO_URI=mongodb+srv://username:password@cluster.mongodb.net/dbname');
    }
    
    process.exit(1);
  }
};

export default connectDB;

