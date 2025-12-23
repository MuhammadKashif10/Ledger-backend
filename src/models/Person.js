import mongoose from 'mongoose';

/**
 * Person Model
 * Represents individuals for whom money is tracked
 */
const personSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Name is required'],
      trim: true,
      index: true, // Index for search functionality
    },
    phone: {
      type: String,
      default: '',
      trim: true,
    },
    email: {
      type: String,
      default: null,
      lowercase: true,
      trim: true,
      match: [/^\S+@\S+\.\S+$/, 'Please provide a valid email'],
    },
    address: {
      type: String,
      default: null,
      trim: true,
    },
    notes: {
      type: String,
      default: null,
      trim: true,
    },
    // Calculated fields - updated via aggregation or triggers
    totalIn: {
      type: Number,
      default: 0,
      min: 0,
    },
    totalOut: {
      type: Number,
      default: 0,
      min: 0,
    },
    balance: {
      type: Number,
      default: 0,
    },
    // Reference to user who owns this person record
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true, // Index for user-based queries
    },
  },
  {
    timestamps: true,
  }
);

// Compound index for user and name search
personSchema.index({ userId: 1, name: 1 });

// Index for phone and email searches
personSchema.index({ phone: 1 });
personSchema.index({ email: 1 });

// Virtual for balance calculation (alternative approach)
personSchema.virtual('calculatedBalance').get(function () {
  return this.totalIn - this.totalOut;
});

// Ensure virtuals are included in JSON output
personSchema.set('toJSON', { virtuals: true });

const Person = mongoose.model('Person', personSchema);

export default Person;

