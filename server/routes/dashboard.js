const express = require('express');
const router = express.Router();
const { getDashboard, getReports } = require('../controllers/dashboardController');
const { protect } = require('../middleware/auth');
const { requireRole } = require('../middleware/rbac');

router.use(protect);
router.get('/', getDashboard);
router.get('/reports', requireRole('manager', 'super_admin'), getReports);

module.exports = router;
