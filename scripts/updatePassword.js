import dotenv from 'dotenv';
import mongoose from 'mongoose';
import User from '../src/models/User.js';
import bcrypt from 'bcryptjs';

// Load environment variables
dotenv.config({ path: './.env' });

const updatePassword = async () => {
  try {
    // Connect to MongoDB
    await mongoose.connect(process.env.MONGO_URI);
    console.log('✅ Connected to MongoDB\n');

    const email = 'kashifadmin@gmail.com';
    const newPassword = 'Kashif123';

    // Find user
    const user = await User.findOne({ email });

    if (!user) {
      console.log('❌ User not found with email:', email);
      await mongoose.disconnect();
      process.exit(1);
    }

    console.log('✅ User found:', user.email);
    console.log('Updating password...\n');

    // Hash new password
    const salt = await bcrypt.genSalt(12);
    const hashedPassword = await bcrypt.hash(newPassword, salt);

    // Update password directly in database (bypass mongoose hooks)
    await User.updateOne(
      { _id: user._id },
      { $set: { password: hashedPassword } }
    );

    console.log('✅ Password updated successfully!\n');

    // Verify the new password
    const updatedUser = await User.findById(user._id).select('+password');
    const isValid = await updatedUser.comparePassword(newPassword);
    console.log('Password verification test:', isValid ? '✅ PASSED' : '❌ FAILED');

    await mongoose.disconnect();
    console.log('\n✅ Disconnected from MongoDB');
    process.exit(0);
  } catch (error) {
    console.error('❌ Error:', error.message);
    await mongoose.disconnect();
    process.exit(1);
  }
};

updatePassword();

