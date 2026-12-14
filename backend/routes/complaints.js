const express = require('express');
const router = express.Router();
const Complaint = require('../models/Complaint');
const Category = require('../models/Category');
const StatusHistory = require('../models/StatusHistory');
const verifyToken = require('../middleware/auth');
const requireRole = require('../middleware/role');

// All routes require student authentication
router.use(verifyToken, requireRole('student'));

// GET /api/complaints — list own complaints
router.get('/', async (req, res) => {
  try {
    const complaints = await Complaint.find({ student: req.user._id })
      .populate('category', 'name')
      .sort({ createdAt: -1 });
    res.json(complaints);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// POST /api/complaints — submit new complaint
router.post('/', async (req, res) => {
  try {
    const { categoryId, title, description, location, priority } = req.body;

    // Validate required fields
    if (!title || !title.trim()) {
      return res.status(400).json({ message: 'Title is required.' });
    }
    if (!description || !description.trim()) {
      return res.status(400).json({ message: 'Description is required.' });
    }
    if (!categoryId) {
      return res.status(400).json({ message: 'Category is required.' });
    }
    if (!priority || !['Low', 'Medium', 'High'].includes(priority)) {
      return res.status(400).json({ message: 'Priority must be Low, Medium, or High.' });
    }

    // Verify category exists
    const category = await Category.findById(categoryId);
    if (!category) {
      return res.status(400).json({ message: 'Invalid category.' });
    }

    const complaint = await Complaint.create({
      student: req.user._id,
      category: categoryId,
      title: title.trim(),
      description: description.trim(),
      location: location ? location.trim() : '',
      priority,
      status: 'Pending',
    });

    // Record initial status in StatusHistory
    await StatusHistory.create({
      complaint: complaint._id,
      status: 'Pending',
      changedBy: req.user._id,
      note: 'Complaint submitted',
    });

    const populated = await complaint.populate('category', 'name');
    res.status(201).json(populated);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// GET /api/complaints/:id — get own complaint detail
router.get('/:id', async (req, res) => {
  try {
    const complaint = await Complaint.findOne({
      _id: req.params.id,
      student: req.user._id,
    }).populate('category', 'name').populate('student', 'name email');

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

module.exports = router;
