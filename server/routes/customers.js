const express = require('express');
const router = express.Router();
const { getCustomers, getCustomer, createCustomer, updateCustomer, deleteCustomer } = require('../controllers/customersController');
const { protect } = require('../middleware/auth');
const { requireRole } = require('../middleware/rbac');

router.use(protect);
router.route('/').get(getCustomers).post(requireRole('sales_rep', 'manager', 'super_admin'), createCustomer);
router.route('/:id').get(getCustomer).put(requireRole('sales_rep', 'manager', 'super_admin'), updateCustomer).delete(requireRole('manager', 'super_admin'), deleteCustomer);

module.exports = router;
