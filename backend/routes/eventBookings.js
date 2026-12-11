// Event booking routes (SCRUM-24). Mounted at /api in server.js.
const express = require('express');
const { identifyUser, requireAuth, requireRole, ROLES } = require('../middleware/auth');
const {
  submitBooking,
  checkBookingStatus,
  listBookings,
  updateBooking,
} = require('../controllers/eventBookingController');

const router = express.Router();
const staffOnly = [requireAuth, requireRole(ROLES.ADMIN, ROLES.STAFF)];

// Anyone can send the form. identifyUser links it to the account when signed in.
router.post('/events/bookings', identifyUser, submitBooking); // POST /api/events/bookings
router.get('/events/bookings/status', checkBookingStatus); // GET /api/events/bookings/status?reference=&email=

router.get('/admin/event-bookings', ...staffOnly, listBookings); // GET /api/admin/event-bookings
router.patch('/admin/event-bookings/:id', ...staffOnly, updateBooking); // PATCH /api/admin/event-bookings/:id

module.exports = router;
