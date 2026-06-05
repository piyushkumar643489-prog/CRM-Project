const Activity = require('../models/Activity');

// @desc  Get activities (filterable by relatedTo)
exports.getActivities = async (req, res, next) => {
  try {
    const filter = {};
    if (req.query.model && req.query.id) {
      filter['relatedTo.model'] = req.query.model;
      filter['relatedTo.id'] = req.query.id;
    }
    if (req.query.type) filter.type = req.query.type;
    if (req.user.role === 'sales_rep') filter.createdBy = req.user._id;

    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 30;
    const skip = (page - 1) * limit;

    const [activities, total] = await Promise.all([
      Activity.find(filter)
        .populate('createdBy', 'name avatar')
        .populate('assignedTo', 'name')
        .sort({ createdAt: -1 })
        .skip(skip).limit(limit),
      Activity.countDocuments(filter),
    ]);

    res.json({ success: true, count: activities.length, total, pages: Math.ceil(total / limit), data: activities });
  } catch (err) {
    next(err);
  }
};

// @desc  Create activity
exports.createActivity = async (req, res, next) => {
  try {
    const activity = await Activity.create({ ...req.body, createdBy: req.user._id });
    const populated = await activity.populate('createdBy', 'name avatar');
    res.status(201).json({ success: true, data: populated });
  } catch (err) {
    next(err);
  }
};

// @desc  Update activity
exports.updateActivity = async (req, res, next) => {
  try {
    const activity = await Activity.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true })
      .populate('createdBy', 'name avatar');
    if (!activity) return res.status(404).json({ success: false, message: 'Activity not found.' });
    res.json({ success: true, data: activity });
  } catch (err) {
    next(err);
  }
};

// @desc  Delete activity
exports.deleteActivity = async (req, res, next) => {
  try {
    await Activity.findByIdAndDelete(req.params.id);
    res.json({ success: true, message: 'Activity deleted.' });
  } catch (err) {
    next(err);
  }
};
