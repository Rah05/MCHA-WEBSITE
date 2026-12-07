
import { useRef, useState } from "react";
import { getCart, clearCart } from "../utils/cart";
import { placeOrder } from "../api/checkout";
import { useCartQuote } from "../utils/useCartQuote";
import "./CheckoutPage.css";
import "./PaymentPage.css";

function getCheckoutDetails() {
try {
return JSON.parse(
sessionStorage.getItem("mcha_checkout") || "null"
);
} catch {
return null;
}
}

export default function PaymentPage() {
const [cart] = useState(getCart);
const [details] = useState(getCheckoutDetails);
const [method, setMethod] = useState("card");
const [accepted, setAccepted] = useState(false);
const [error, setError] = useState("");
const [submitting, setSubmitting] = useState(false);
const [order, setOrder] = useState(null);
const [uncertain, setUncertain] = useState(false);

const submissionLock = useRef(false);

const {
quote,
loading,
error: quoteError,
ready,
subtotal,
shipping,
total,
refresh
} = useCartQuote(cart);

async function handlePayment(e) {
e.preventDefault();

if (submissionLock.current || order || uncertain) {
return;
}

setError("");

if (!cart.length) {
setError("Your shopping cart is empty.");
return;
}

if (
!details?.firstName ||
!details?.lastName ||
!details?.email ||
!details?.address ||
!details?.city ||
!details?.state ||
!details?.zip ||
!details?.country
) {
setError("Please complete your shipping information.");
return;
}

if (!ready) {
setError("Please verify your cart before continuing.");
return;
}

if (!accepted) {
setError("Please confirm your order details.");
return;
}

submissionLock.current = true;
setSubmitting(true);

try {
const createdOrder = await placeOrder(cart, details);

if (!createdOrder?.orderNumber) {
throw new Error(
"The server did not return an order confirmation."
);
}

setOrder(createdOrder);

try {
clearCart();
sessionStorage.removeItem("mcha_checkout");
} catch {
// The order already exists even if local cleanup fails.
}
} catch (err) {
if (err.status === 409) {
setError(
err.message ||
"Product availability changed. Please review your cart."
);

setAccepted(false);
refresh();
} else if (
err.status >= 400 &&
err.status < 500
) {
setError(
err.message || "Unable to create your order."
);
} else {
setUncertain(true);

setError(
"Order creation could not be confirmed. " +
"Please check with the store before submitting again."
);
}
} finally {
submissionLock.current = false;
setSubmitting(false);
}
}

if (order) {
return (
<main className="mcha-checkout">
<header className="checkout-header">
<a href="/">M.CHA MATCHA</a>
<a href="/shop">Continue Shopping</a>
</header>

<section className="checkout-panel">
<h1>Order Created</h1>

<p>
Your order has been successfully created.
</p>

<div className="checkout-row">
<span>Order Number</span>
<strong>{order.orderNumber}</strong>
</div>

<div className="checkout-row">
<span>Order Status</span>
<strong>{order.status || "pending"}</strong>
</div>

<div className="checkout-row">
<span>Subtotal</span>
<span>
${Number(order.subtotal || 0).toFixed(2)}
</span>
</div>

<div className="checkout-row">
<span>Shipping</span>
<span>
${Number(order.shipping || 0).toFixed(2)}
</span>
</div>

<hr />

<div className="checkout-row">
<strong>Total</strong>
<strong>
${Number(order.total || 0).toFixed(2)}
</strong>
</div>

<div className="payment-notice">
Payment is pending. No payment has been
collected. Secure card processing will be
available after payment integration is complete.
</div>

<a href="/shop">Continue Shopping</a>
</section>
</main>
);
}

return (
<main className="mcha-checkout">
<header className="checkout-header">
<a href="/">M.CHA MATCHA</a>
<a href="/checkout">Back to Shipping</a>
</header>

<div className="checkout-steps">
<a href="/cart">1. Cart</a>
<a href="/checkout">2. Shipping</a>
<strong>3. Payment</strong>
</div>

<h1>Payment</h1>
<p>Review your order and payment method.</p>

{!cart.length || !details ? (
<section className="checkout-panel">
<h2>Checkout information required</h2>

<p>
Add products and complete your shipping
details before continuing.
</p>

<a href={cart.length ? "/checkout" : "/shop"}>
Continue
</a>
</section>
) : (
<div className="checkout-layout">
<form
className="checkout-panel"
onSubmit={handlePayment}
>
<h2>Shipping Information</h2>

<div className="payment-address">
<strong>
{details.firstName} {details.lastName}
</strong>

<p>{details.email}</p>
<p>{details.phone}</p>
<p>{details.address}</p>

{details.apartment && (
<p>{details.apartment}</p>
)}

<p>
{details.city}, {details.state} {details.zip}
</p>

<p>{details.country}</p>

<a href="/checkout">
Edit Shipping Details
</a>
</div>

<h2>Payment Method</h2>

<label className="payment-method">
<input
type="radio"
name="paymentMethod"
value="card"
checked={method === "card"}
onChange={e => setMethod(e.target.value)}
disabled={submitting}
/>

<span>Credit or Debit Card</span>
</label>

<div className="payment-brands">
<span>VISA</span>
<span>Mastercard</span>
<span>AMEX</span>
</div>

<div className="payment-notice">
Secure card processing is not connected yet.
You can create a pending order, but no
payment will be collected.
</div>

<label className="payment-confirm">
<input
type="checkbox"
checked={accepted}
disabled={submitting}
onChange={e =>
setAccepted(e.target.checked)
}
/>

<span>
I have reviewed my order and shipping
information and understand that payment
will remain pending.
</span>
</label>

{(error || quoteError) && (
<div className="payment-error" role="alert">
{error || quoteError}
</div>
)}

<button
type="submit"
className="checkout-button"
disabled={
!ready ||
!accepted ||
submitting ||
uncertain
}
>
{submitting
? "Creating Order..."
: loading
? "Verifying Cart..."
: "Place Order — Payment Pending"}
</button>

<p className="payment-secure">
Secure payment integration pending
</p>
</form>

<aside className="checkout-panel checkout-summary">
<h2>Order Summary</h2>

{loading && (
<p role="status">
Verifying prices and availability...
</p>
)}

{quoteError && (
<div role="alert">
<p>{quoteError}</p>

<button
type="button"
disabled={submitting}
onClick={refresh}
>
Check Again
</button>

<p>
<a href="/cart">Review Cart</a>
</p>
</div>
)}

{quote?.items?.map(item => (
<div
className="checkout-row"
key={item.productId}
>
<span>
{item.name || "Product"} × {item.quantity}
</span>

<span>
{item.available
? `$${Number(item.lineTotal).toFixed(2)}`
: "Unavailable"}
</span>
</div>
))}

<hr />

<div className="checkout-row">
<span>Subtotal</span>
<span>
{ready ? `$${subtotal.toFixed(2)}` : "—"}
</span>
</div>

<div className="checkout-row">
<span>Shipping</span>
<span>
{ready ? `$${shipping.toFixed(2)}` : "—"}
</span>
</div>

<hr />

<div className="checkout-row">
<strong>Total</strong>
<strong>
{ready ? `$${total.toFixed(2)}` : "—"}
</strong>
</div>
</aside>
</div>
)}
</main>
);
}

