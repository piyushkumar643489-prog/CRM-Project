const express = require('express');
const router = express.Router();
const { getActivities, createActivity, updateActivity, deleteActivity } = require('../controllers/activitiesController');
const { protect } = require('../middleware/auth');
const { requireRole } = require('../middleware/rbac');

router.use(protect);
router.route('/').get(getActivities).post(requireRole('sales_rep', 'manager', 'super_admin'), createActivity);
router.route('/:id').put(requireRole('sales_rep', 'manager', 'super_admin'), updateActivity).delete(requireRole('manager', 'super_admin'), deleteActivity);

module.exports = router;
