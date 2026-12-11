require('dotenv').config();
const authRoutes = require('./routes/auth')
const express = require('express');
const cors = require('cors');

const healthRoutes = require('./routes/health');
const { enforceHttps, securityHeaders } = require('./middleware/security');

const app = express();
const PORT = process.env.PORT || 3000;

// Hosting platforms put a load balancer in front of us, so believe its
// X-Forwarded-* headers for the client's protocol and IP address (SCRUM-53).
app.set('trust proxy', 1);

// Security first, before any route or body parsing: a request that arrived over
// plain HTTP is turned away before we do any work on it.
app.use(securityHeaders());
app.use(enforceHttps);

app.use(cors());
app.use(express.json());

// Routes
app.use('/api/health', healthRoutes);
app.use('/api/auth', authRoutes);
// Add new route files here, e.g. app.use('/api/auth', require('./routes/auth'));
app.use('/api/users', require('./routes/users'));
app.use('/api/auth', require('./routes/login')); // POST /api/auth/login (SCRUM-98)
app.use('/api', require('./routes/schedules')); // admin schedules, my schedule, clock in/out
app.use('/api/auth', require('./routes/password')); // forgot/reset password (SCRUM-100)
app.use('/api/orders', require('./routes/orders')); // order history (SCRUM-82, SCRUM-83)
app.use('/api/orders', require('./routes/orderStatus')); // order status (SCRUM-103)
app.use('/api/admin/orders', require('./routes/adminOrders')); // every order, for the admin orders page (SCRUM-105)
app.use('/api/admin/products', require('./routes/adminProducts')); // admin products: add, edit, delete, price (SCRUM-63 to 66)
app.use('/api/products', require('./routes/products')); // public shop catalog; wholesale prices only for approved accounts (SCRUM-89)
app.use('/api/wholesale', require('./routes/wholesale')); // wholesale inquiry form and follow-up (SCRUM-91)
app.use('/api', require('./routes/checkout')); // POST /api/cart/quote, POST /api/checkout (SCRUM-85, SCRUM-86)
app.use('/api', require('./routes/popups')); // pop-up calendar, public and admin (SCRUM-23)
app.use('/api', require('./routes/eventBookings')); // event booking requests and status (SCRUM-24)
app.use('/api/admin/dashboard', require('./routes/adminDashboard')); // admin dashboard summary

// Basic error handler
app.use((err, req, res, next) => {
  console.error(err);
  res.status(500).json({ error: 'Internal server error' });
});

if (require.main === module) {
  app.listen(PORT, () => {
    console.log(`M.CHA API running on http://localhost:${PORT}`);
  });
}

module.exports = app;
