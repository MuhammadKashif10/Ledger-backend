import express from 'express';
import {
  createPerson,
  getPersons,
  getPersonById,
  updatePerson,
  deletePerson,
} from '../controllers/personController.js';
import { authenticate } from '../middlewares/auth.js';
import { personValidator } from '../utils/validators.js';
import { validate } from '../middlewares/validate.js';

const router = express.Router();

// All routes require authentication
router.use(authenticate);

// Request logging middleware (for debugging)
router.use((req, res, next) => {
  console.log(`[${new Date().toISOString()}] ${req.method} ${req.path}`);
  if (req.method === 'POST' || req.method === 'PUT') {
    console.log('Request body:', JSON.stringify(req.body, null, 2));
  }
  next();
});

/**
 * @route   POST /api/persons
 * @desc    Create a new person
 * @access  Private
 */
router.post('/', personValidator, validate, createPerson);

/**
 * @route   GET /api/persons
 * @desc    Get all persons
 * @access  Private
 */
router.get('/', getPersons);

/**
 * @route   GET /api/persons/:id
 * @desc    Get single person by ID
 * @access  Private
 */
router.get('/:id', getPersonById);

/**
 * @route   PUT /api/persons/:id
 * @desc    Update person
 * @access  Private
 */
router.put('/:id', personValidator, validate, updatePerson);

/**
 * @route   DELETE /api/persons/:id
 * @desc    Delete person
 * @access  Private
 */
router.delete('/:id', deletePerson);

export default router;

