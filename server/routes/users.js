const express = require('express');
const router = express.Router();
const { getUsers, getUser, updateUser, deleteUser } = require('../controllers/usersController');
const { protect } = require('../middleware/auth');
const { requireRole } = require('../middleware/rbac');

router.use(protect);
router.get('/', requireRole('manager', 'super_admin'), getUsers);
router.get('/:id', getUser);
router.put('/:id', requireRole('super_admin'), updateUser);
router.delete('/:id', requireRole('super_admin'), deleteUser);

module.exports = router;
