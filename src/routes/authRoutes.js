import express from 'express';
import {
  login,
  register,
  getMe,
} from '../controllers/authController.js';
import { authenticate } from '../middlewares/auth.js';
import { loginValidator, registerValidator } from '../utils/validators.js';
import { validate } from '../middlewares/validate.js';

const router = express.Router();

/**
 * @route   POST /api/auth/login
 * @desc    Login user
 * @access  Public
 */
router.post('/login', loginValidator, validate, login);

/**
 * @route   POST /api/auth/register
 * @desc    Register new user
 * @access  Public
 */
router.post('/register', registerValidator, validate, register);

/**
 * @route   GET /api/auth/me
 * @desc    Get current user
 * @access  Private
 */
router.get('/me', authenticate, getMe);

export default router;

