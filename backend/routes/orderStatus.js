const express = require('express');
const { ROLES, requireAuth, requireRole } = require('../middleware/auth');
const { getOrderStatus, updateOrderStatus } = require('../controllers/orderStatusController');

const router = express.Router();

// Mounted at /api/orders in server.js
router.get('/:id/status', requireAuth, getOrderStatus);
router.patch('/:id/status', requireAuth, requireRole(ROLES.ADMIN, ROLES.STAFF), updateOrderStatus);

module.exports = router;
