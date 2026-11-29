const router = require('express').Router();
const mongoose = require('mongoose');
const Provider = require('../models/Provider');
const { protect, authorize } = require('../middleware/auth');

const esc = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

// Aggregation pipeline that computes the "trust score" for each provider:
// average rating + number of completed jobs
const trustPipeline = [
  { $lookup: { from: 'users', localField: 'user', foreignField: '_id', as: 'u' } },
  { $unwind: '$u' },
  { $lookup: { from: 'reviews', localField: '_id', foreignField: 'provider', as: 'reviews' } },
  { $lookup: {
      from: 'servicerequests',
      let: { pid: '$_id' },
      pipeline: [
        { $match: { $expr: { $and: [{ $eq: ['$provider', '$$pid'] }, { $eq: ['$status', 'completed'] }] } } },
        { $count: 'n' },
      ],
      as: 'done',
  } },
  { $addFields: {
      name: '$u.name',
      email: '$u.email',
      avgRating: { $round: [{ $ifNull: [{ $avg: '$reviews.rating' }, 0] }, 1] },
      reviewCount: { $size: '$reviews' },
      completedJobs: { $ifNull: [{ $arrayElemAt: ['$done.n', 0] }, 0] },
  } },
  { $addFields: {
      // Trust score (0-100): 70% from rating, 30% from experience (capped at 30 jobs)
      trustScore: { $round: [{ $add: [
        { $multiply: [{ $divide: ['$avgRating', 5] }, 70] },
        { $multiply: [{ $divide: [{ $min: ['$completedJobs', 30] }, 30] }, 30] },
      ] }, 0] },
  } },
  { $project: { u: 0, reviews: 0, done: 0 } },
];

// Search providers by service and area (public)
router.get('/', async (req, res) => {
  try {
    const { service, area } = req.query;
    const match = { isActive: true, serviceCategory: { $ne: '' } };
    if (service) {
      const r = new RegExp(esc(service.trim()), 'i');
      match.$or = [{ serviceCategory: r }, { skills: r }];
    }
    if (area) match.area = new RegExp(esc(area.trim()), 'i');
    const providers = await Provider.aggregate([{ $match: match }, ...trustPipeline, { $sort: { trustScore: -1, avgRating: -1 } }]);
    res.json({ providers });
  } catch (e) { res.status(500).json({ message: e.message }); }
});

// Own profile (provider)
router.get('/me/profile', protect, authorize('provider'), async (req, res) => {
  const [p] = await Provider.aggregate([{ $match: { user: req.user._id } }, ...trustPipeline]);
  res.json({ provider: p });
});

router.put('/me/profile', protect, authorize('provider'), async (req, res) => {
  try {
    const { serviceCategory, skills, area, hourlyRate, phone, bio } = req.body;
    const update = {
      serviceCategory, area, phone, bio,
      hourlyRate: Number(hourlyRate) || 0,
      skills: Array.isArray(skills) ? skills : String(skills || '').split(',').map((s) => s.trim()).filter(Boolean),
    };
    const p = await Provider.findOneAndUpdate({ user: req.user._id }, update, { new: true, upsert: true });
    res.json({ provider: p });
  } catch (e) { res.status(500).json({ message: e.message }); }
});

// Single provider (public)
router.get('/:id', async (req, res) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) return res.status(400).json({ message: 'Invalid id' });
    const [p] = await Provider.aggregate([{ $match: { _id: new mongoose.Types.ObjectId(req.params.id) } }, ...trustPipeline]);
    if (!p) return res.status(404).json({ message: 'Provider not found' });
    res.json({ provider: p });
  } catch (e) { res.status(500).json({ message: e.message }); }
});

module.exports = router;
