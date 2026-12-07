
import { useState } from "react";
import { getCart } from "../utils/cart";
import { useCartQuote } from "../utils/useCartQuote";
import "./CheckoutPage.css";

function getInitialDetails() {
const defaults = {
firstName: "",
lastName: "",
email: "",
phone: "",
address: "",
apartment: "",
city: "",
state: "",
zip: "",
country: "United States"
};

try {
const saved = JSON.parse(
sessionStorage.getItem("mcha_checkout") || "null"
);

return {
...defaults,
...(saved || {})
};
} catch {
return defaults;
}
}

export default function CheckoutPage() {
const [cart] = useState(getCart);
const [details, setDetails] = useState(getInitialDetails);

const {
quote,
loading,
error,
ready,
subtotal,
shipping,
total,
refresh
} = useCartQuote(cart);

function handleChange(e) {
const { name, value } = e.target;

setDetails(previous => ({
...previous,
[name]: value
}));
}

function handleSubmit(e) {
e.preventDefault();

if (!ready) {
return;
}

sessionStorage.setItem(
"mcha_checkout",
JSON.stringify(details)
);

window.location.href = "/payment";
}

function field(
label,
name,
type = "text",
required = true
) {
return (
<label>
{label}

<input
name={name}
type={type}
value={details[name]}
onChange={handleChange}
required={required}
/>
</label>
);
}

return (
<main className="mcha-checkout">
<header className="checkout-header">
<a href="/">M.CHA MATCHA</a>
<a href="/cart">Back to Cart</a>
</header>

<div className="checkout-steps">
<a href="/cart">1. Cart</a>
<strong>2. Shipping</strong>
<span>3. Payment</span>
</div>

<h1>Checkout</h1>
<p>Enter your contact and shipping information.</p>

{!cart.length ? (
<section className="checkout-panel">
<h2>Your cart is empty</h2>
<a href="/shop">Continue Shopping</a>
</section>
) : (
<div className="checkout-layout">
<form
className="checkout-panel"
onSubmit={handleSubmit}
>
<h2>Contact Information</h2>

{field("Email Address", "email", "email")}
{field("Phone Number", "phone", "tel", false)}

<h2>Shipping Address</h2>

<div className="checkout-grid">
{field("First Name", "firstName")}
{field("Last Name", "lastName")}
</div>

{field("Street Address", "address")}

{field(
"Apartment / Suite (Optional)",
"apartment",
"text",
false
)}

<div className="checkout-grid">
{field("City", "city")}
{field("State", "state")}
</div>

<div className="checkout-grid">
{field("ZIP Code", "zip")}

<label>
Country

<select
name="country"
value={details.country}
onChange={handleChange}
>
<option>United States</option>
</select>
</label>
</div>

{error && (
<div role="alert">
<p>{error}</p>
<a href="/cart">Review Cart</a>
</div>
)}

<button
type="submit"
className="checkout-button"
disabled={!ready}
>
{loading
? "Verifying Cart..."
: "Continue to Payment"}
</button>
</form>

<aside className="checkout-panel checkout-summary">
<h2>Order Summary</h2>

{loading && (
<p role="status">
Verifying prices and availability...
</p>
)}

{error && (
<div role="alert">
<p>{error}</p>

<button type="button" onClick={refresh}>
Check Again
</button>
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

<small>
Order totals are provided by the
checkout service.
</small>
</aside>
</div>
)}
</main>
);
}


