const express = require('express');
const router = express.Router();
const { getLeads, getLead, createLead, updateLead, deleteLead, convertLead } = require('../controllers/leadsController');
const { protect } = require('../middleware/auth');
const { requireRole } = require('../middleware/rbac');

router.use(protect);
router.route('/').get(getLeads).post(requireRole('sales_rep', 'manager', 'super_admin'), createLead);
router.route('/:id').get(getLead).put(requireRole('sales_rep', 'manager', 'super_admin'), updateLead).delete(requireRole('manager', 'super_admin'), deleteLead);
router.post('/:id/convert', requireRole('sales_rep', 'manager', 'super_admin'), convertLead);

module.exports = router;
