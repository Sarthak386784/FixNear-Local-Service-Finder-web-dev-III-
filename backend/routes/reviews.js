const router = require('express').Router();
const mongoose = require('mongoose');
const Review = require('../models/Review');
const ServiceRequest = require('../models/ServiceRequest');
const { protect, authorize } = require('../middleware/auth');

// Customer rates provider after the job is completed
router.post('/', protect, authorize('customer'), async (req, res) => {
  try {
    const { requestId, rating, comment } = req.body;
    const r = Number(rating);
    if (!mongoose.isValidObjectId(requestId)) return res.status(400).json({ message: 'Invalid request' });
    if (!(r >= 1 && r <= 5)) return res.status(400).json({ message: 'Rating must be between 1 and 5' });
    const job = await ServiceRequest.findById(requestId);
    if (!job || String(job.customer) !== String(req.user._id)) return res.status(404).json({ message: 'Request not found' });
    if (job.status !== 'completed') return res.status(400).json({ message: 'You can rate only after the job is completed' });
    if (await Review.findOne({ request: job._id })) return res.status(409).json({ message: 'You already rated this job' });
    const review = await Review.create({ request: job._id, customer: req.user._id, provider: job.provider, rating: r, comment });
    res.status(201).json({ review });
  } catch (e) { res.status(500).json({ message: e.message }); }
});

router.get('/provider/:id', async (req, res) => {
  if (!mongoose.isValidObjectId(req.params.id)) return res.status(400).json({ message: 'Invalid id' });
  const reviews = await Review.find({ provider: req.params.id }).populate('customer', 'name').sort({ createdAt: -1 });
  res.json({ reviews });
});

module.exports = router;
