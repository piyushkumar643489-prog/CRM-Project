const Deal = require('../models/Deal');
const Activity = require('../models/Activity');

const buildFilter = (user, query = {}) => {
  const filter = {};
  if (query.stage) filter.stage = query.stage;
  if (query.assignedTo) filter.assignedTo = query.assignedTo;
  if (query.search) {
    filter.$or = [{ title: { $regex: query.search, $options: 'i' } }];
  }
  if (user.role === 'sales_rep') filter.assignedTo = user._id;
  return filter;
};

// @desc  Get all deals
exports.getDeals = async (req, res, next) => {
  try {
    const filter = buildFilter(req.user, req.query);
    const deals = await Deal.find(filter)
      .populate('assignedTo', 'name email avatar')
      .populate('relatedTo.id')
      .sort({ updatedAt: -1 });
    res.json({ success: true, count: deals.length, data: deals });
  } catch (err) {
    next(err);
  }
};

// @desc  Get single deal
exports.getDeal = async (req, res, next) => {
  try {
    const deal = await Deal.findById(req.params.id)
      .populate('assignedTo', 'name email avatar')
      .populate('relatedTo.id');
    if (!deal) return res.status(404).json({ success: false, message: 'Deal not found.' });
    const activities = await Activity.find({ 'relatedTo.id': deal._id, 'relatedTo.model': 'Deal' })
      .populate('createdBy', 'name avatar').sort({ createdAt: -1 });
    res.json({ success: true, data: deal, activities });
  } catch (err) {
    next(err);
  }
};

// @desc  Create deal
exports.createDeal = async (req, res, next) => {
  try {
    const deal = await Deal.create({ ...req.body, assignedTo: req.body.assignedTo || req.user._id });
    res.status(201).json({ success: true, data: deal });
  } catch (err) {
    next(err);
  }
};

// @desc  Update deal (includes stage change for Kanban)
exports.updateDeal = async (req, res, next) => {
  try {
    const deal = await Deal.findById(req.params.id);
    if (!deal) return res.status(404).json({ success: false, message: 'Deal not found.' });
    if (req.user.role === 'sales_rep' && deal.assignedTo?.toString() !== req.user._id.toString()) {
      return res.status(403).json({ success: false, message: 'Access denied.' });
    }
    // Auto-set close date when won/lost
    if (req.body.stage === 'won' || req.body.stage === 'lost') {
      req.body.actualCloseDate = new Date();
    }
    const updated = await Deal.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true })
      .populate('assignedTo', 'name email avatar').populate('relatedTo.id');
    res.json({ success: true, data: updated });
  } catch (err) {
    next(err);
  }
};

// @desc  Delete deal
exports.deleteDeal = async (req, res, next) => {
  try {
    const deal = await Deal.findByIdAndDelete(req.params.id);
    if (!deal) return res.status(404).json({ success: false, message: 'Deal not found.' });
    await Activity.deleteMany({ 'relatedTo.id': req.params.id, 'relatedTo.model': 'Deal' });
    res.json({ success: true, message: 'Deal deleted.' });
  } catch (err) {
    next(err);
  }
};
