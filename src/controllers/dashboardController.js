import Transaction from '../models/Transaction.js';
import Person from '../models/Person.js';

/**
 * @desc    Get dashboard summary statistics
 * @route   GET /api/stats/summary
 * @access  Private
 */
export const getSummary = async (req, res, next) => {
  try {
    const { startDate, endDate } = req.query;

    // Build match query
    const matchQuery = { userId: req.userId };

    if (startDate || endDate) {
      matchQuery.date = {};
      if (startDate) {
        matchQuery.date.$gte = new Date(startDate);
      }
      if (endDate) {
        const end = new Date(endDate);
        end.setHours(23, 59, 59, 999);
        matchQuery.date.$lte = end;
      }
    }

    // Aggregate transactions by type
    const stats = await Transaction.aggregate([
      {
        $match: matchQuery,
      },
      {
        $group: {
          _id: '$type',
          total: { $sum: '$amount' },
        },
      },
    ]);

    let totalReceived = 0;
    let totalTransferred = 0;

    stats.forEach((item) => {
      if (item._id === 'IN') {
        totalReceived = item.total;
      } else if (item._id === 'OUT') {
        totalTransferred = item.total;
      }
    });

    const netBalance = totalReceived - totalTransferred;

    // Get total transactions count
    const totalTransactions = await Transaction.countDocuments(matchQuery);

    // Get total persons count
    const totalPersons = await Person.countDocuments({ userId: req.userId });

    res.status(200).json({
      success: true,
      data: {
        totalReceived,
        totalTransferred,
        netBalance,
        totalTransactions,
        totalPersons,
      },
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Get monthly statistics for charts
 * @route   GET /api/stats/monthly
 * @access  Private
 */
export const getMonthlyStats = async (req, res, next) => {
  try {
    const { startDate, endDate, limit = 12 } = req.query;

    // Build match query
    const matchQuery = { userId: req.userId };

    if (startDate || endDate) {
      matchQuery.date = {};
      if (startDate) {
        matchQuery.date.$gte = new Date(startDate);
      }
      if (endDate) {
        const end = new Date(endDate);
        end.setHours(23, 59, 59, 999);
        matchQuery.date.$lte = end;
      }
    }

    // Aggregate by month
    const monthlyData = await Transaction.aggregate([
      {
        $match: matchQuery,
      },
      {
        $group: {
          _id: {
            year: { $year: '$date' },
            month: { $month: '$date' },
            type: '$type',
          },
          total: { $sum: '$amount' },
        },
      },
      {
        $sort: {
          '_id.year': -1,
          '_id.month': -1,
        },
      },
      {
        $limit: parseInt(limit) * 2, // *2 because we have IN and OUT
      },
      {
        $group: {
          _id: {
            year: '$_id.year',
            month: '$_id.month',
          },
          data: {
            $push: {
              type: '$_id.type',
              total: '$total',
            },
          },
        },
      },
      {
        $sort: {
          '_id.year': -1,
          '_id.month': -1,
        },
      },
    ]);

    // Format data for frontend
    const formattedData = monthlyData.map((item) => {
      const monthNames = [
        'Jan',
        'Feb',
        'Mar',
        'Apr',
        'May',
        'Jun',
        'Jul',
        'Aug',
        'Sep',
        'Oct',
        'Nov',
        'Dec',
      ];

      const monthName = monthNames[item._id.month - 1];
      const monthLabel = `${monthName} ${item._id.year}`;

      let inflow = 0;
      let outflow = 0;

      item.data.forEach((d) => {
        if (d.type === 'IN') {
          inflow = d.total;
        } else if (d.type === 'OUT') {
          outflow = d.total;
        }
      });

      return {
        month: monthLabel,
        inflow,
        outflow,
      };
    });

    // Reverse to show oldest first
    formattedData.reverse();

    res.status(200).json({
      success: true,
      data: formattedData,
    });
  } catch (error) {
    next(error);
  }
};

