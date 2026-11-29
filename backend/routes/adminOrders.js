// Admin orders list (SCRUM-105). Mounted at /api/admin/orders in server.js.
// Admin and staff only, the same people who can change an order's status (SCRUM-103).
const express = require('express');
const { requireAuth, requireRole, ROLES } = require('../middleware/auth');
const { listAllOrders } = require('../controllers/adminOrderController');

const router = express.Router();

router.use(requireAuth, requireRole(ROLES.ADMIN, ROLES.STAFF));

router.get('/', listAllOrders); // GET /api/admin/orders

module.exports = router;
