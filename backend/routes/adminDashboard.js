// Admin dashboard summary. Mounted at /api/admin/dashboard in server.js.
const express = require('express');
const { requireAuth, requireRole, ROLES } = require('../middleware/auth');
const { getDashboard } = require('../controllers/adminDashboardController');

const router = express.Router();

router.get('/', requireAuth, requireRole(ROLES.ADMIN, ROLES.STAFF), getDashboard); // GET /api/admin/dashboard

module.exports = router;
