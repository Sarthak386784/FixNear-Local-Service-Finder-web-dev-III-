const router = require('express').Router();
const User = require('../models/User');
const Provider = require('../models/Provider');
const ServiceRequest = require('../models/ServiceRequest');
const Review = require('../models/Review');
const { protect, authorize } = require('../middleware/auth');

router.use(protect, authorize('admin'));

router.get('/stats', async (req, res) => {
  const [users, providers, requests, completed, reviews] = await Promise.all([
    User.countDocuments(), Provider.countDocuments(), ServiceRequest.countDocuments(),
    ServiceRequest.countDocuments({ status: 'completed' }), Review.countDocuments(),
  ]);
  res.json({ users, providers, requests, completed, reviews });
});

router.get('/users', async (req, res) => {
  const users = await User.find().select('-password -refreshToken').sort({ createdAt: -1 });
  res.json({ users });
});

router.delete('/users/:id', async (req, res) => {
  const u = await User.findById(req.params.id);
  if (!u) return res.status(404).json({ message: 'User not found' });
  if (u.role === 'admin') return res.status(400).json({ message: 'Cannot delete an admin' });
  await Provider.deleteOne({ user: u._id });
  await u.deleteOne();
  res.json({ message: 'User deleted' });
});

router.get('/providers', async (req, res) => {
  const providers = await Provider.find().populate('user', 'name email');
  res.json({ providers });
});

// Activate / deactivate a provider listing
router.patch('/providers/:id/toggle', async (req, res) => {
  const p = await Provider.findById(req.params.id);
  if (!p) return res.status(404).json({ message: 'Provider not found' });
  p.isActive = !p.isActive;
  await p.save();
  res.json({ provider: p });
});

router.get('/requests', async (req, res) => {
  const requests = await ServiceRequest.find()
    .populate('customer', 'name')
    .populate({ path: 'provider', populate: { path: 'user', select: 'name' } })
    .sort({ createdAt: -1 });
  res.json({ requests });
});

module.exports = router;
