import express from 'express';
import {
  createTransaction,
  getTransactions,
  getTransactionById,
  deleteTransaction,
} from '../controllers/transactionController.js';
import { authenticate } from '../middlewares/auth.js';
import { transactionValidator } from '../utils/validators.js';
import { validate } from '../middlewares/validate.js';
import upload from '../config/multer.js';

const router = express.Router();

// All routes require authentication
router.use(authenticate);

/**
 * @route   POST /api/transactions
 * @desc    Create a new transaction
 * @access  Private
 */
router.post(
  '/',
  upload.single('receiptImage'), // Handle single file upload
  transactionValidator,
  validate,
  createTransaction
);

/**
 * @route   GET /api/transactions
 * @desc    Get all transactions
 * @access  Private
 * Query params: personId, startDate, endDate, type, page, limit
 */
router.get('/', getTransactions);

/**
 * @route   GET /api/transactions/:id
 * @desc    Get single transaction by ID
 * @access  Private
 */
router.get('/:id', getTransactionById);

/**
 * @route   DELETE /api/transactions/:id
 * @desc    Delete transaction
 * @access  Private
 */
router.delete('/:id', deleteTransaction);

export default router;

