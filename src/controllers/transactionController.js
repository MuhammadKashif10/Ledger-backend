import Transaction from '../models/Transaction.js';
import Person from '../models/Person.js';

/**
 * @desc    Create a new transaction
 * @route   POST /api/transactions
 * @access  Private
 */
export const createTransaction = async (req, res, next) => {
  try {
    console.log('=== CREATE TRANSACTION CONTROLLER CALLED ===');
    console.log('Request body:', req.body);
    console.log('Request file:', req.file);
    console.log('Request userId:', req.userId);

    const { personId, amount, type, date, time, note, receiptImage } = req.body;

    // Verify person exists and belongs to user
    const person = await Person.findOne({
      _id: personId,
      userId: req.userId,
    });

    console.log('Person lookup result:', person ? `Found: ${person.name}` : 'Not found');

    if (!person) {
      console.log('❌ Person not found for userId:', req.userId);
      return res.status(404).json({
        success: false,
        error: 'Person not found',
      });
    }

    // Handle receipt image upload
    // If file is uploaded via multer, use that; otherwise use receiptImage from body (if provided)
    let imagePath = null;
    if (req.file) {
      // For local storage, use the file path
      // For cloud storage, upload here and get URL
      imagePath = `/uploads/${req.file.filename}`;
    } else if (receiptImage) {
      // Fallback to receiptImage from body if provided
      imagePath = receiptImage;
    }

    // Create transaction
    const transactionData = {
      personId,
      personName: person.name,
      amount,
      type,
      date: new Date(date),
      time,
      note,
      receiptImage: imagePath,
      userId: req.userId,
    };

    console.log('Creating transaction with data:', transactionData);

    const transaction = await Transaction.create(transactionData);

    console.log('✅ Transaction created successfully in database!');
    console.log('Transaction ID:', transaction._id);

    // Update person totals using aggregation
    await updatePersonTotals(personId);

    // Verify it was saved
    const savedTransaction = await Transaction.findById(transaction._id);
    console.log('✅ Verified transaction exists in database:', savedTransaction ? 'YES' : 'NO');

    // Map _id to id for frontend compatibility
    const transactionResponse = {
      ...transaction.toObject(),
      id: transaction._id.toString(),
      personId: transaction.personId.toString(),
    };

    res.status(201).json({
      success: true,
      data: { transaction: transactionResponse },
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Get all transactions
 * @route   GET /api/transactions
 * @access  Private
 */
export const getTransactions = async (req, res, next) => {
  try {
    const {
      personId,
      startDate,
      endDate,
      type,
      page = 1,
      limit = 50,
    } = req.query;

    // Build query
    const query = { userId: req.userId };

    if (personId) {
      query.personId = personId;
    }

    if (type) {
      query.type = type;
    }

    if (startDate || endDate) {
      query.date = {};
      if (startDate) {
        query.date.$gte = new Date(startDate);
      }
      if (endDate) {
        // Include the entire end date
        const end = new Date(endDate);
        end.setHours(23, 59, 59, 999);
        query.date.$lte = end;
      }
    }

    // Pagination
    const skip = (parseInt(page) - 1) * parseInt(limit);
    const limitNum = parseInt(limit);

    // Get transactions with pagination
    const transactionsRaw = await Transaction.find(query)
      .populate('personId', 'name email phone')
      .sort({ date: -1, time: -1 })
      .skip(skip)
      .limit(limitNum)
      .lean();

    // Map _id to id for frontend compatibility
    const transactions = transactionsRaw.map((t) => ({
      ...t,
      id: t._id.toString(),
      personId: t.personId?._id ? t.personId._id.toString() : t.personId?.toString() || t.personId,
    }));

    // Get total count
    const total = await Transaction.countDocuments(query);

    res.status(200).json({
      success: true,
      data: {
        transactions,
        pagination: {
          page: parseInt(page),
          limit: limitNum,
          total,
          pages: Math.ceil(total / limitNum),
        },
      },
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Get single transaction by ID
 * @route   GET /api/transactions/:id
 * @access  Private
 */
export const getTransactionById = async (req, res, next) => {
  try {
    const { id } = req.params;

    const transaction = await Transaction.findOne({
      _id: id,
      userId: req.userId,
    }).populate('personId', 'name email phone').lean();

    if (!transaction) {
      return res.status(404).json({
        success: false,
        error: 'Transaction not found',
      });
    }

    // Map _id to id for frontend compatibility
    const transactionResponse = {
      ...transaction,
      id: transaction._id.toString(),
      personId: transaction.personId?._id ? transaction.personId._id.toString() : transaction.personId?.toString() || transaction.personId,
    };

    res.status(200).json({
      success: true,
      data: { transaction: transactionResponse },
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Delete transaction
 * @route   DELETE /api/transactions/:id
 * @access  Private
 */
export const deleteTransaction = async (req, res, next) => {
  try {
    const { id } = req.params;

    const transaction = await Transaction.findOne({
      _id: id,
      userId: req.userId,
    });

    if (!transaction) {
      return res.status(404).json({
        success: false,
        error: 'Transaction not found',
      });
    }

    const personId = transaction.personId;

    // Delete transaction
    await Transaction.findByIdAndDelete(id);

    // Update person totals
    await updatePersonTotals(personId);

    res.status(200).json({
      success: true,
      message: 'Transaction deleted successfully',
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Helper function to update person totals based on transactions
 * Uses MongoDB aggregation for performance
 */
const updatePersonTotals = async (personId) => {
  const totals = await Transaction.aggregate([
    {
      $match: { personId: personId },
    },
    {
      $group: {
        _id: '$type',
        total: { $sum: '$amount' },
      },
    },
  ]);

  let totalIn = 0;
  let totalOut = 0;

  totals.forEach((item) => {
    if (item._id === 'IN') {
      totalIn = item.total;
    } else if (item._id === 'OUT') {
      totalOut = item.total;
    }
  });

  const balance = totalIn - totalOut;

  await Person.findByIdAndUpdate(personId, {
    totalIn,
    totalOut,
    balance,
  });
};

