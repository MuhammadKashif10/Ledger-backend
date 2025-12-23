import mongoose from 'mongoose';

/**
 * Transaction Model
 * Represents individual money transactions (IN or OUT)
 */
const transactionSchema = new mongoose.Schema(
  {
    personId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Person',
      required: [true, 'Person ID is required'],
      index: true, // Critical index for person-based queries
    },
    personName: {
      type: String,
      required: [true, 'Person name is required'],
      trim: true,
      index: true, // Index for search functionality
    },
    amount: {
      type: Number,
      required: [true, 'Amount is required'],
      min: [0.01, 'Amount must be greater than 0'],
    },
    type: {
      type: String,
      enum: ['IN', 'OUT'],
      required: [true, 'Transaction type is required'],
      index: true, // Index for filtering by type
    },
    date: {
      type: Date,
      required: [true, 'Date is required'],
      index: true, // Critical index for date range queries
    },
    time: {
      type: String,
      required: [true, 'Time is required'],
      match: [/^([0-1]?[0-9]|2[0-3]):[0-5][0-9]$/, 'Please provide a valid time format (HH:mm)'],
    },
    note: {
      type: String,
      default: null,
      trim: true,
    },
    receiptImage: {
      type: String, // URL or file path
      default: null,
    },
    // Reference to user who created this transaction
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

// Compound indexes for common query patterns
transactionSchema.index({ userId: 1, personId: 1 });
transactionSchema.index({ userId: 1, date: -1 }); // Descending for recent first
transactionSchema.index({ userId: 1, type: 1, date: -1 });
transactionSchema.index({ userId: 1, personId: 1, date: -1 });

// Index for date range queries
transactionSchema.index({ date: 1, type: 1 });

const Transaction = mongoose.model('Transaction', transactionSchema);

export default Transaction;

