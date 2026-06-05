const Lead = require('../models/Lead');
const Customer = require('../models/Customer');
const Activity = require('../models/Activity');

// Build filter based on role
const buildFilter = (user, query = {}) => {
  const filter = {};
  if (query.status) filter.status = query.status;
  if (query.source) filter.source = query.source;
  if (query.assignedTo) filter.assignedTo = query.assignedTo;
  if (query.search) {
    filter.$or = [
      { firstName: { $regex: query.search, $options: 'i' } },
      { lastName: { $regex: query.search, $options: 'i' } },
      { email: { $regex: query.search, $options: 'i' } },
      { company: { $regex: query.search, $options: 'i' } },
    ];
  }
  // Sales reps only see their own leads
  if (user.role === 'sales_rep') filter.assignedTo = user._id;
  return filter;
};

// @desc  Get all leads
// @route GET /api/leads
exports.getLeads = async (req, res, next) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 20;
    const skip = (page - 1) * limit;
    const filter = buildFilter(req.user, req.query);
    const [leads, total] = await Promise.all([
      Lead.find(filter).populate('assignedTo', 'name email avatar').sort({ createdAt: -1 }).skip(skip).limit(limit),
      Lead.countDocuments(filter),
    ]);
    res.json({
      success: true,
      count: leads.length,
      total,
      pages: Math.ceil(total / limit),
      currentPage: page,
      data: leads,
    });
  } catch (err) {
    next(err);
  }
};

// @desc  Get single lead
// @route GET /api/leads/:id
exports.getLead = async (req, res, next) => {
  try {
    const lead = await Lead.findById(req.params.id).populate('assignedTo', 'name email avatar');
    if (!lead) return res.status(404).json({ success: false, message: 'Lead not found.' });
    const activities = await Activity.find({ 'relatedTo.id': lead._id, 'relatedTo.model': 'Lead' })
      .populate('createdBy', 'name avatar')
      .sort({ createdAt: -1 });
    res.json({ success: true, data: lead, activities });
  } catch (err) {
    next(err);
  }
};

// @desc  Create lead
// @route POST /api/leads
exports.createLead = async (req, res, next) => {
  try {
    const lead = await Lead.create({ ...req.body, assignedTo: req.body.assignedTo || req.user._id });
    res.status(201).json({ success: true, data: lead });
  } catch (err) {
    next(err);
  }
};

// @desc  Update lead
// @route PUT /api/leads/:id
exports.updateLead = async (req, res, next) => {
  try {
    const lead = await Lead.findById(req.params.id);
    if (!lead) return res.status(404).json({ success: false, message: 'Lead not found.' });
    // Sales reps can only edit their own
    if (req.user.role === 'sales_rep' && lead.assignedTo?.toString() !== req.user._id.toString()) {
      return res.status(403).json({ success: false, message: 'Access denied.' });
    }
    const updated = await Lead.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true })
      .populate('assignedTo', 'name email avatar');
    res.json({ success: true, data: updated });
  } catch (err) {
    next(err);
  }
};

// @desc  Delete lead
// @route DELETE /api/leads/:id
exports.deleteLead = async (req, res, next) => {
  try {
    const lead = await Lead.findByIdAndDelete(req.params.id);
    if (!lead) return res.status(404).json({ success: false, message: 'Lead not found.' });
    await Activity.deleteMany({ 'relatedTo.id': req.params.id, 'relatedTo.model': 'Lead' });
    res.json({ success: true, message: 'Lead deleted.' });
  } catch (err) {
    next(err);
  }
};

// @desc  Convert lead to customer
// @route POST /api/leads/:id/convert
exports.convertLead = async (req, res, next) => {
  try {
    const lead = await Lead.findById(req.params.id);
    if (!lead) return res.status(404).json({ success: false, message: 'Lead not found.' });
    if (lead.isConverted) {
      return res.status(400).json({ success: false, message: 'Lead already converted.' });
    }
    const customer = await Customer.create({
      firstName: lead.firstName,
      lastName: lead.lastName,
      email: lead.email,
      phone: lead.phone,
      company: lead.company,
      jobTitle: lead.jobTitle,
      assignedTo: lead.assignedTo,
      convertedFrom: lead._id,
      notes: lead.notes,
      tags: lead.tags,
    });
    lead.isConverted = true;
    lead.convertedToCustomer = customer._id;
    lead.status = 'won';
    await lead.save();
    res.status(201).json({ success: true, data: customer });
  } catch (err) {
    next(err);
  }
};
