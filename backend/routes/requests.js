const router = require('express').Router();
const mongoose = require('mongoose');
const ServiceRequest = require('../models/ServiceRequest');
const Provider = require('../models/Provider');
const Review = require('../models/Review');
const { protect, authorize } = require('../middleware/auth');

// Customer sends a job request
router.post('/', protect, authorize('customer'), async (req, res) => {
  try {
    const { providerId, serviceType, description, address, preferredDate } = req.body;
    if (!mongoose.isValidObjectId(providerId)) return res.status(400).json({ message: 'Invalid provider' });
    if (!serviceType || !description || !address) return res.status(400).json({ message: 'Service, description and address are required' });
    const provider = await Provider.findById(providerId);
    if (!provider) return res.status(404).json({ message: 'Provider not found' });
    const reqDoc = await ServiceRequest.create({
      customer: req.user._id, provider: provider._id, serviceType, description, address,
      preferredDate: preferredDate || undefined,
    });
    res.status(201).json({ request: reqDoc });
  } catch (e) { res.status(500).json({ message: e.message }); }
});

// My requests (customer: sent, provider: received)
router.get('/mine', protect, authorize('customer', 'provider'), async (req, res) => {
  try {
    let filter;
    if (req.user.role === 'customer') filter = { customer: req.user._id };
    else {
      const p = await Provider.findOne({ user: req.user._id });
      filter = { provider: p ? p._id : null };
    }
    const list = await ServiceRequest.find(filter)
      .populate({ path: 'provider', populate: { path: 'user', select: 'name' } })
      .populate('customer', 'name email')
      .sort({ createdAt: -1 }).lean();
    const reviews = await Review.find({ request: { $in: list.map((r) => r._id) } }).lean();
    const map = new Map(reviews.map((r) => [String(r.request), r]));
    res.json({ requests: list.map((r) => ({ ...r, review: map.get(String(r._id)) || null })) });
  } catch (e) { res.status(500).json({ message: e.message }); }
});

// Provider updates status: requested -> accepted/rejected, accepted -> completed
router.patch('/:id/status', protect, authorize('provider'), async (req, res) => {
  try {
    const { status } = req.body;
    const p = await Provider.findOne({ user: req.user._id });
    const job = await ServiceRequest.findById(req.params.id);
    if (!job || !p || String(job.provider) !== String(p._id)) return res.status(404).json({ message: 'Request not found' });
    const allowed = { requested: ['accepted', 'rejected'], accepted: ['completed'] };
    if (!(allowed[job.status] || []).includes(status))
      return res.status(400).json({ message: `Cannot change status from ${job.status} to ${status}` });
    job.status = status;
    await job.save();
    res.json({ request: job });
  } catch (e) { res.status(500).json({ message: e.message }); }
});

module.exports = router;
