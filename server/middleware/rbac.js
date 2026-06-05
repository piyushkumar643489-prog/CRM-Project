// Role hierarchy: super_admin > manager > sales_rep > viewer
const ROLE_LEVELS = {
  super_admin: 4,
  manager: 3,
  sales_rep: 2,
  viewer: 1,
};

/**
 * Require at least a minimum role level
 */
const requireRole = (...roles) => (req, res, next) => {
  if (!req.user) {
    return res.status(401).json({ success: false, message: 'Not authenticated.' });
  }
  if (!roles.includes(req.user.role)) {
    return res.status(403).json({
      success: false,
      message: `Access denied. Required role: ${roles.join(' or ')}.`,
    });
  }
  next();
};

/**
 * Check if user can modify a record (owner or manager+)
 */
const canModify = (assignedToField = 'assignedTo') => (req, res, next) => {
  const { role, _id } = req.user;
  const resource = req.resource; // set by controller before calling this

  if (!resource) return next(); // let controller handle

  const isOwner = resource[assignedToField]?.toString() === _id.toString();
  const isManagerOrAbove = ROLE_LEVELS[role] >= ROLE_LEVELS['manager'];

  if (!isOwner && !isManagerOrAbove) {
    return res.status(403).json({
      success: false,
      message: 'Access denied. You can only modify records assigned to you.',
    });
  }
  next();
};

module.exports = { requireRole, canModify, ROLE_LEVELS };
