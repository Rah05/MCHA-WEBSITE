// Pop-up calendar routes (SCRUM-23). Mounted at /api in server.js.
const express = require('express');
const { requireAuth, requireRole, ROLES } = require('../middleware/auth');
const {
  listPublicPopups,
  listAdminPopups,
  createPopup,
  updatePopup,
  deletePopup,
} = require('../controllers/popupController');

const router = express.Router();
// Staff can see the list (they work the pop-ups); only admins change it (SCRUM-129).
const staffOnly = [requireAuth, requireRole(ROLES.ADMIN, ROLES.STAFF)];
const adminOnly = [requireAuth, requireRole(ROLES.ADMIN)];

router.get('/popups', listPublicPopups); // GET /api/popups?from=&to=

router.get('/admin/popups', ...staffOnly, listAdminPopups); // GET /api/admin/popups
router.post('/admin/popups', ...adminOnly, createPopup); // POST /api/admin/popups
router.patch('/admin/popups/:id', ...adminOnly, updatePopup); // PATCH /api/admin/popups/:id
router.delete('/admin/popups/:id', ...adminOnly, deletePopup); // DELETE /api/admin/popups/:id

module.exports = router;
