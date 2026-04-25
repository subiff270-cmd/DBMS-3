const express = require('express');
const router = express.Router();
const { getAllUsers, toggleBlockUser, deleteUser, changeUserRole, getAdminInsights } = require('../controllers/adminController');
const { authenticateToken, requireRole } = require('../middleware/auth');

router.use(authenticateToken, requireRole('admin'));

router.get('/users', getAllUsers);
router.get('/insights', getAdminInsights);
router.put('/users/:userId/block', toggleBlockUser);
router.put('/users/:userId/role', changeUserRole);
router.delete('/users/:userId', deleteUser);

module.exports = router;
