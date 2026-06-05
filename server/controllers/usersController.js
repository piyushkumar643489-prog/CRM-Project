const User = require('../models/User');
const { ROLE_LEVELS } = require('../middleware/rbac');

// @desc  Get all users
// @route GET /api/users
// @access Private (manager+)
exports.getUsers = async (req, res, next) => {
  try {
    const users = await User.find().sort({ createdAt: -1 });
    res.json({ success: true, count: users.length, data: users });
  } catch (err) {
    next(err);
  }
};

// @desc  Get single user
// @route GET /api/users/:id
// @access Private
exports.getUser = async (req, res, next) => {
  try {
    const user = await User.findById(req.params.id);
    if (!user) return res.status(404).json({ success: false, message: 'User not found.' });
    res.json({ success: true, data: user });
  } catch (err) {
    next(err);
  }
};

// @desc  Update user
// @route PUT /api/users/:id
// @access Private (super_admin)
exports.updateUser = async (req, res, next) => {
  try {
    const { name, email, role, phone, department, isActive } = req.body;
    const user = await User.findByIdAndUpdate(
      req.params.id,
      { name, email, role, phone, department, isActive },
      { new: true, runValidators: true }
    );
    if (!user) return res.status(404).json({ success: false, message: 'User not found.' });
    res.json({ success: true, data: user });
  } catch (err) {
    next(err);
  }
};

// @desc  Delete user
// @route DELETE /api/users/:id
// @access Private (super_admin)
exports.deleteUser = async (req, res, next) => {
  try {
    if (req.params.id === req.user._id.toString()) {
      return res.status(400).json({ success: false, message: 'Cannot delete yourself.' });
    }
    await User.findByIdAndUpdate(req.params.id, { isActive: false });
    res.json({ success: true, message: 'User deactivated successfully.' });
  } catch (err) {
    next(err);
  }
};
