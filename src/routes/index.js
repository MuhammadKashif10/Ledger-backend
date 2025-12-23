import express from 'express';
import authRoutes from './authRoutes.js';
import personRoutes from './personRoutes.js';
import transactionRoutes from './transactionRoutes.js';
import dashboardRoutes from './dashboardRoutes.js';
import exportRoutes from './exportRoutes.js';

const router = express.Router();

// API Routes
router.use('/auth', authRoutes);
router.use('/persons', personRoutes);
router.use('/transactions', transactionRoutes);
router.use('/stats', dashboardRoutes);
router.use('/export', exportRoutes);

export default router;

