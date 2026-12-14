const express = require('express');
const router = express.Router();
const Complaint = require('../models/Complaint');
const Category = require('../models/Category');
const StatusHistory = require('../models/StatusHistory');
const verifyToken = require('../middleware/auth');
const requireRole = require('../middleware/role');

// All routes require admin authentication
router.use(verifyToken, requireRole('admin'));

// GET /api/admin/categories — list all categories (for filter UI)
router.get('/categories', async (req, res) => {
  try {
    const categories = await Category.find().sort('name');
    res.json(categories);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// GET /api/admin/summary — counts by status and by category
router.get('/summary', async (req, res) => {
  try {
    const byStatus = await Complaint.aggregate([
      { $group: { _id: '$status', count: { $sum: 1 } } },
      { $sort: { _id: 1 } },
    ]);

    const byCategory = await Complaint.aggregate([
      {
        $lookup: {
          from: 'categories',
          localField: 'category',
          foreignField: '_id',
          as: 'categoryInfo',
        },
      },
      { $unwind: '$categoryInfo' },
      { $group: { _id: '$categoryInfo.name', count: { $sum: 1 } } },
      { $sort: { _id: 1 } },
    ]);

    res.json({ byStatus, byCategory });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// GET /api/admin/complaints — list all complaints with optional filters
router.get('/complaints', async (req, res) => {
  try {
    const filter = {};
    if (req.query.status) filter.status = req.query.status;
    if (req.query.category) filter.category = req.query.category;

    const complaints = await Complaint.find(filter)
      .populate('student', 'name email')
      .populate('category', 'name')
      .sort({ createdAt: -1 });

    res.json(complaints);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// GET /api/admin/complaints/:id — get single complaint with history
router.get('/complaints/:id', async (req, res) => {
  try {
    const complaint = await Complaint.findById(req.params.id)
      .populate('student', 'name email')
      .populate('category', 'name');

    if (!complaint) {
      return res.status(404).json({ message: 'Complaint not found.' });
    }

    const history = await StatusHistory.find({ complaint: complaint._id })
      .populate('changedBy', 'name role')
      .sort({ changedAt: 1 });

    res.json({ complaint, history });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// PATCH /api/admin/complaints/:id — update status and/or remarks
router.patch('/complaints/:id', async (req, res) => {
  try {
    const { status, remarks } = req.body;
    const validStatuses = ['Pending', 'In Progress', 'Resolved'];

    const complaint = await Complaint.findById(req.params.id);
    if (!complaint) {
      return res.status(404).json({ message: 'Complaint not found.' });
    }

    const previousStatus = complaint.status;
    let statusChanged = false;

    if (status && !validStatuses.includes(status)) {
      return res.status(400).json({ message: 'Invalid status value.' });
    }

    if (status && status !== previousStatus) {
      complaint.status = status;
      statusChanged = true;
    }

    if (remarks !== undefined) {
      complaint.remarks = remarks;
    }

    complaint.updatedAt = new Date();
    await complaint.save();

    // Record status change in StatusHistory
    if (statusChanged) {
      await StatusHistory.create({
        complaint: complaint._id,
        status: complaint.status,
        changedBy: req.user._id,
        note: `Status changed from ${previousStatus} to ${complaint.status}`,
      });
    }

    const updated = await Complaint.findById(complaint._id)
      .populate('student', 'name email')
      .populate('category', 'name');

    res.json(updated);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;
