const Customer = require('../models/Customer');
const Activity = require('../models/Activity');
const Deal = require('../models/Deal');

const buildFilter = (user, query = {}) => {
  const filter = {};
  if (query.status) filter.status = query.status;
  if (query.assignedTo) filter.assignedTo = query.assignedTo;
  if (query.search) {
    filter.$or = [
      { firstName: { $regex: query.search, $options: 'i' } },
      { lastName: { $regex: query.search, $options: 'i' } },
      { email: { $regex: query.search, $options: 'i' } },
      { company: { $regex: query.search, $options: 'i' } },
    ];
  }
  if (user.role === 'sales_rep') filter.assignedTo = user._id;
  return filter;
};

// @desc  Get all customers
exports.getCustomers = async (req, res, next) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 20;
    const skip = (page - 1) * limit;
    const filter = buildFilter(req.user, req.query);
    const [customers, total] = await Promise.all([
      Customer.find(filter).populate('assignedTo', 'name email avatar').sort({ createdAt: -1 }).skip(skip).limit(limit),
      Customer.countDocuments(filter),
    ]);
    res.json({ success: true, count: customers.length, total, pages: Math.ceil(total / limit), currentPage: page, data: customers });
  } catch (err) {
    next(err);
  }
};

// @desc  Get single customer with deals & activities
exports.getCustomer = async (req, res, next) => {
  try {
    const customer = await Customer.findById(req.params.id).populate('assignedTo', 'name email avatar');
    if (!customer) return res.status(404).json({ success: false, message: 'Customer not found.' });
    const [activities, deals] = await Promise.all([
      Activity.find({ 'relatedTo.id': customer._id, 'relatedTo.model': 'Customer' })
        .populate('createdBy', 'name avatar').sort({ createdAt: -1 }),
      Deal.find({ 'relatedTo.model': 'Customer', 'relatedTo.id': customer._id })
        .populate('assignedTo', 'name').sort({ createdAt: -1 }),
    ]);
    res.json({ success: true, data: customer, activities, deals });
  } catch (err) {
    next(err);
  }
};

// @desc  Create customer
exports.createCustomer = async (req, res, next) => {
  try {
    const customer = await Customer.create({ ...req.body, assignedTo: req.body.assignedTo || req.user._id });
    res.status(201).json({ success: true, data: customer });
  } catch (err) {
    next(err);
  }
};

// @desc  Update customer
exports.updateCustomer = async (req, res, next) => {
  try {
    const customer = await Customer.findById(req.params.id);
    if (!customer) return res.status(404).json({ success: false, message: 'Customer not found.' });
    if (req.user.role === 'sales_rep' && customer.assignedTo?.toString() !== req.user._id.toString()) {
      return res.status(403).json({ success: false, message: 'Access denied.' });
    }
    const updated = await Customer.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true })
      .populate('assignedTo', 'name email avatar');
    res.json({ success: true, data: updated });
  } catch (err) {
    next(err);
  }
};

// @desc  Delete customer
exports.deleteCustomer = async (req, res, next) => {
  try {
    const customer = await Customer.findByIdAndDelete(req.params.id);
    if (!customer) return res.status(404).json({ success: false, message: 'Customer not found.' });
    await Activity.deleteMany({ 'relatedTo.id': req.params.id, 'relatedTo.model': 'Customer' });
    res.json({ success: true, message: 'Customer deleted.' });
  } catch (err) {
    next(err);
  }
};
