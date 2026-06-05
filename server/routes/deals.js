const express = require('express');
const router = express.Router();
const { getDeals, getDeal, createDeal, updateDeal, deleteDeal } = require('../controllers/dealsController');
const { protect } = require('../middleware/auth');
const { requireRole } = require('../middleware/rbac');

router.use(protect);
router.route('/').get(getDeals).post(requireRole('sales_rep', 'manager', 'super_admin'), createDeal);
router.route('/:id').get(getDeal).put(requireRole('sales_rep', 'manager', 'super_admin'), updateDeal).delete(requireRole('manager', 'super_admin'), deleteDeal);

module.exports = router;
