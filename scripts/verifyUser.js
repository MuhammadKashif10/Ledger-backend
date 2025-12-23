import dotenv from 'dotenv';
import mongoose from 'mongoose';
import User from '../src/models/User.js';
import bcrypt from 'bcryptjs';

// Load environment variables
dotenv.config({ path: './.env' });

const verifyUser = async () => {
  try {
    // Connect to MongoDB
    await mongoose.connect(process.env.MONGO_URI);
    console.log('✅ Connected to MongoDB\n');

    const email = 'kashifadmin@gmail.com';
    const password = 'Kashif123';

    // Find user
    const user = await User.findOne({ email }).select('+password');

    if (!user) {
      console.log('❌ User not found with email:', email);
      await mongoose.disconnect();
      process.exit(1);
    }

    console.log('✅ User found:');
    console.log('   ID:', user._id);
    console.log('   Name:', user.name);
    console.log('   Email:', user.email);
    console.log('   Role:', user.role);
    console.log('   Has password:', !!user.password);
    console.log('\nTesting password...');

    // Test password
    const isValid = await user.comparePassword(password);
    console.log('Password valid:', isValid ? '✅ YES' : '❌ NO');

    // Also test with bcrypt directly
    const directTest = await bcrypt.compare(password, user.password);
    console.log('Direct bcrypt test:', directTest ? '✅ YES' : '❌ NO');

    await mongoose.disconnect();
    console.log('\n✅ Disconnected from MongoDB');
    process.exit(0);
  } catch (error) {
    console.error('❌ Error:', error.message);
    await mongoose.disconnect();
    process.exit(1);
  }
};

verifyUser();

