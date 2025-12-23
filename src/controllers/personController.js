import Person from '../models/Person.js';
import Transaction from '../models/Transaction.js';

/**
 * @desc    Create a new person
 * @route   POST /api/persons
 * @access  Private
 */
export const createPerson = async (req, res, next) => {
  try {
    console.log('=== CREATE PERSON CONTROLLER CALLED ===');
    console.log('Request body:', req.body);
    console.log('Request userId:', req.userId);
    console.log('Request user:', req.user);

    const { name, phone = '', email, address, notes } = req.body;

    // Validate required fields
    if (!name || name.trim() === '') {
      console.log('Validation failed: Name is required');
      return res.status(400).json({
        success: false,
        error: 'Name is required',
      });
    }

    // Ensure userId exists
    if (!req.userId) {
      console.log('Authentication failed: userId missing');
      return res.status(401).json({
        success: false,
        error: 'User authentication required',
      });
    }

    const personData = {
      name: name.trim(),
      phone: phone || '',
      email: email || undefined,
      address: address || undefined,
      notes: notes || undefined,
      userId: req.userId,
      totalIn: 0,
      totalOut: 0,
      balance: 0,
    };

    console.log('Creating person with data:', personData);

    const person = await Person.create(personData);

    console.log('✅ Person created successfully in database!');
    console.log('Person ID:', person._id);
    console.log('Person data:', JSON.stringify(person, null, 2));

    // Verify it was saved by querying it back
    const savedPerson = await Person.findById(person._id);
    console.log('✅ Verified person exists in database:', savedPerson ? 'YES' : 'NO');

    // Convert _id to id for frontend compatibility
    const personResponse = person.toObject ? person.toObject() : person;
    personResponse.id = personResponse._id.toString();

    res.status(201).json({
      success: true,
      data: { person: personResponse },
    });
  } catch (error) {
    console.error('❌ Error creating person:');
    console.error('Error name:', error.name);
    console.error('Error message:', error.message);
    console.error('Error stack:', error.stack);
    next(error);
  }
};

/**
 * @desc    Get all persons for the authenticated user
 * @route   GET /api/persons
 * @access  Private
 */
export const getPersons = async (req, res, next) => {
  try {
    const { search, page = 1, limit = 50 } = req.query;

    // Build query
    const query = { userId: req.userId };

    // Add search functionality
    if (search) {
      query.$or = [
        { name: { $regex: search, $options: 'i' } },
        { phone: { $regex: search, $options: 'i' } },
        { email: { $regex: search, $options: 'i' } },
      ];
    }

    // Pagination
    const skip = (parseInt(page) - 1) * parseInt(limit);
    const limitNum = parseInt(limit);

    // Get persons with pagination
    const persons = await Person.find(query)
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limitNum)
      .lean();

    // Convert _id to id for frontend compatibility
    const personsWithId = persons.map((person) => ({
      ...person,
      id: person._id.toString(),
    }));

    // Get total count for pagination
    const total = await Person.countDocuments(query);

    res.status(200).json({
      success: true,
      data: {
        persons: personsWithId,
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
 * @desc    Get single person by ID
 * @route   GET /api/persons/:id
 * @access  Private
 */
export const getPersonById = async (req, res, next) => {
  try {
    const { id } = req.params;

    const person = await Person.findOne({
      _id: id,
      userId: req.userId,
    });

    if (!person) {
      return res.status(404).json({
        success: false,
        error: 'Person not found',
      });
    }

    // Convert _id to id for frontend compatibility
    const personResponse = person.toObject ? person.toObject() : person;
    personResponse.id = personResponse._id.toString();

    res.status(200).json({
      success: true,
      data: { person: personResponse },
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Update person
 * @route   PUT /api/persons/:id
 * @access  Private
 */
export const updatePerson = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { name, phone, email, address, notes } = req.body;

    const person = await Person.findOneAndUpdate(
      { _id: id, userId: req.userId },
      {
        name,
        phone,
        email,
        address,
        notes,
      },
      {
        new: true,
        runValidators: true,
      }
    );

    if (!person) {
      return res.status(404).json({
        success: false,
        error: 'Person not found',
      });
    }

    // Update personName in all related transactions
    await Transaction.updateMany(
      { personId: id },
      { personName: name }
    );

    // Convert _id to id for frontend compatibility
    const personResponse = person.toObject ? person.toObject() : person;
    personResponse.id = personResponse._id.toString();

    res.status(200).json({
      success: true,
      data: { person: personResponse },
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Delete person
 * @route   DELETE /api/persons/:id
 * @access  Private
 */
export const deletePerson = async (req, res, next) => {
  try {
    const { id } = req.params;

    const person = await Person.findOne({
      _id: id,
      userId: req.userId,
    });

    if (!person) {
      return res.status(404).json({
        success: false,
        error: 'Person not found',
      });
    }

    // Delete all related transactions
    await Transaction.deleteMany({ personId: id });

    // Delete person
    await Person.findByIdAndDelete(id);

    res.status(200).json({
      success: true,
      message: 'Person deleted successfully',
    });
  } catch (error) {
    next(error);
  }
};

