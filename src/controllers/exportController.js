import PDFDocument from 'pdfkit';
import Transaction from '../models/Transaction.js';
import Person from '../models/Person.js';
import { format } from 'date-fns';

/**
 * @desc    Export person ledger as PDF
 * @route   GET /api/export/person/:id
 * @access  Private
 */
export const exportPersonPDF = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { startDate, endDate } = req.query;

    // Get person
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

    // Build transaction query
    const query = {
      personId: id,
      userId: req.userId,
    };

    if (startDate || endDate) {
      query.date = {};
      if (startDate) {
        query.date.$gte = new Date(startDate);
      }
      if (endDate) {
        const end = new Date(endDate);
        end.setHours(23, 59, 59, 999);
        query.date.$lte = end;
      }
    }

    // Get transactions
    const transactions = await Transaction.find(query)
      .sort({ date: 1, time: 1 })
      .lean();

    // Create PDF
    const doc = new PDFDocument({
      margin: 50,
      size: 'A4',
    });

    // Set response headers
    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader(
      'Content-Disposition',
      `attachment; filename="ledger-${person.name}-${Date.now()}.pdf"`
    );

    // Pipe PDF to response
    doc.pipe(res);

    // Header
    doc.fontSize(20).text('Ledger Report', { align: 'center' });
    doc.moveDown();

    // Person Information
    doc.fontSize(14).text('Person Details', { underline: true });
    doc.moveDown(0.5);
    doc.fontSize(12);
    doc.text(`Name: ${person.name}`);
    if (person.email) doc.text(`Email: ${person.email}`);
    if (person.phone) doc.text(`Phone: ${person.phone}`);
    if (person.address) doc.text(`Address: ${person.address}`);
    doc.moveDown();

    // Date Range
    if (startDate || endDate) {
      doc.text('Date Range:', { underline: true });
      doc.text(
        `${startDate ? format(new Date(startDate), 'PPP') : 'Beginning'} - ${
          endDate ? format(new Date(endDate), 'PPP') : 'Today'
        }`
      );
      doc.moveDown();
    }

    // Summary
    doc.text('Summary', { underline: true });
    doc.moveDown(0.5);
    doc.text(`Total Received: $${person.totalIn.toFixed(2)}`);
    doc.text(`Total Transferred: $${person.totalOut.toFixed(2)}`);
    doc.text(`Net Balance: $${person.balance.toFixed(2)}`);
    doc.moveDown();

    // Transactions Table Header
    doc.text('Transaction History', { underline: true });
    doc.moveDown(0.5);

    // Table headers
    const tableTop = doc.y;
    doc.fontSize(10);
    doc.text('Date', 50, tableTop);
    doc.text('Time', 150, tableTop);
    doc.text('Type', 200, tableTop);
    doc.text('Amount', 250, tableTop);
    doc.text('Note', 350, tableTop);

    // Draw line under header
    doc.moveTo(50, doc.y + 5).lineTo(550, doc.y + 5).stroke();
    doc.moveDown(1);

    // Table rows
    let yPosition = doc.y;
    transactions.forEach((transaction) => {
      // Check if we need a new page
      if (yPosition > 700) {
        doc.addPage();
        yPosition = 50;
      }

      const dateStr = format(new Date(transaction.date), 'MMM dd, yyyy');
      const typeStr = transaction.type === 'IN' ? 'Received' : 'Transferred';
      const amountStr = `$${transaction.amount.toFixed(2)}`;
      const noteStr = transaction.note || '-';

      doc.text(dateStr, 50, yPosition);
      doc.text(transaction.time, 150, yPosition);
      doc.text(typeStr, 200, yPosition);
      doc.text(amountStr, 250, yPosition);
      doc.text(noteStr.substring(0, 30), 350, yPosition, {
        width: 200,
        ellipsis: true,
      });

      yPosition += 20;
    });

    // Footer
    doc.fontSize(8);
    doc.text(
      `Generated on ${format(new Date(), 'PPP p')}`,
      50,
      doc.page.height - 50,
      {
        align: 'center',
      }
    );

    // Finalize PDF
    doc.end();
  } catch (error) {
    next(error);
  }
};

