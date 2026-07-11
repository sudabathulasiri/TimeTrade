/**
 * Services Routes – /api/services
 * GET    /          → list all active services (with optional ?category= filter)
 * POST   /          → post a new service (auth required)
 * GET    /:id       → get a single service
 * PATCH  /:id       → update own service
 * DELETE /:id       → deactivate own service
 */

const express = require('express');
const Service = require('../models/Service');
const { protect } = require('../middleware/auth');

const router = express.Router();

// ── List services ─────────────────────────────────────────────────────────────
router.get('/', async (req, res) => {
  try {
    const filter = { isActive: true };
    if (req.query.category) filter.category = req.query.category;

    const services = await Service.find(filter)
      .populate('provider', 'name rating timeBalance')
      .sort({ createdAt: -1 })
      .limit(100);

    res.json({ services });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// ── Get single service ────────────────────────────────────────────────────────
router.get('/:id', async (req, res) => {
  try {
    const service = await Service.findById(req.params.id).populate(
      'provider',
      'name rating bio skills'
    );
    if (!service) return res.status(404).json({ message: 'Service not found' });
    res.json({ service });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// ── Post new service ──────────────────────────────────────────────────────────
router.post('/', protect, async (req, res) => {
  try {
    const { title, category, description, creditsRequired } = req.body;
    const service = await Service.create({
      title,
      category,
      description,
      creditsRequired,
      provider: req.user._id,
    });
    await service.populate('provider', 'name rating');
    res.status(201).json({ service });
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

// ── Update own service ────────────────────────────────────────────────────────
router.patch('/:id', protect, async (req, res) => {
  try {
    const service = await Service.findById(req.params.id);
    if (!service) return res.status(404).json({ message: 'Service not found' });
    if (service.provider.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Not your service' });
    }

    const allowed = ['title', 'category', 'description', 'creditsRequired', 'isActive'];
    allowed.forEach((field) => {
      if (req.body[field] !== undefined) service[field] = req.body[field];
    });

    await service.save();
    res.json({ service });
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

// ── Delete (deactivate) own service ──────────────────────────────────────────
router.delete('/:id', protect, async (req, res) => {
  try {
    const service = await Service.findById(req.params.id);
    if (!service) return res.status(404).json({ message: 'Service not found' });
    if (service.provider.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Not your service' });
    }
    service.isActive = false;
    await service.save();
    res.json({ message: 'Service deactivated' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;
