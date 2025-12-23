import express from 'express';
import {
  getSummary,
  getMonthlyStats,
} from '../controllers/dashboardController.js';
import { authenticate } from '../middlewares/auth.js';

const router = express.Router();

// All routes require authentication
router.use(authenticate);

/**
 * @route   GET /api/stats/summary
 * @desc    Get dashboard summary statistics
 * @access  Private
 * Query params: startDate, endDate
 */
router.get('/summary', getSummary);

/**
 * @route   GET /api/stats/monthly
 * @desc    Get monthly statistics for charts
 * @access  Private
 * Query params: startDate, endDate, limit
 */
router.get('/monthly', getMonthlyStats);

export default router;

