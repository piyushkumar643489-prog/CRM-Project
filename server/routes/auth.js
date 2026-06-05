const express = require('express');
const router = express.Router();
const { register, login, refresh, logout, getMe, updateMe } = require('../controllers/authController');
const { protect } = require('../middleware/auth');
const { requireRole } = require('../middleware/rbac');

router.post('/login', login);
router.post('/refresh', refresh);
router.post('/register', protect, requireRole('super_admin'), register);
router.post('/logout', protect, logout);
router.get('/me', protect, getMe);
router.put('/me', protect, updateMe);

module.exports = router;
