// Cart and checkout routes (SCRUM-85, SCRUM-86). Mounted at /api in server.js:
//   POST /api/cart/quote
//   POST /api/checkout
// Open to guests. identifyUser links the order to the account when someone is signed in,
// and never turns a request away (a stale token just checks out as a guest).
const express = require('express');
const { identifyUser } = require('../middleware/auth');
const { quoteCart, placeOrder } = require('../controllers/checkoutController');

const router = express.Router();

router.post('/cart/quote', quoteCart);
router.post('/checkout', identifyUser, placeOrder);

module.exports = router;
