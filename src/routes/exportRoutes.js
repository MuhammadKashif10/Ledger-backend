import express from 'express';
import { exportPersonPDF } from '../controllers/exportController.js';
import { authenticate } from '../middlewares/auth.js';

const router = express.Router();

// All routes require authentication
router.use(authenticate);

/**
 * @route   GET /api/export/person/:id
 * @desc    Export person ledger as PDF
 * @access  Private
 * Query params: startDate, endDate
 */
router.get('/person/:id', exportPersonPDF);

export default router;

