import { useState } from "react";
import {
getCart,
updateQuantity,
removeFromCart
} from "../utils/cart";
import { useCartQuote } from "../utils/useCartQuote";
import "./CartPage.css";

export default function CartPage() {
const [cart, setCart] = useState(getCart);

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

return (
<main className="mcha-cart">
<header className="mcha-cart-header">
<span>M.CHA MATCHA</span>
<a href="/shop">Continue Shopping</a>
</header>

<h1>Your Shopping Cart</h1>
<p>Review your items before checkout.</p>

<div className="mcha-cart-layout">
<section className="mcha-cart-items">
{cart.length === 0 && (
<div className="mcha-cart-empty">
<h2>Your cart is empty</h2>
<p>Discover your next favorite matcha.</p>
<a href="/shop">Browse Products</a>
</div>
)}

{cart.map(item => {
const verified = quote?.items?.find(
line => Number(line.productId) === Number(item.id)
);

const price = verified?.unitPrice;
const lineTotal = verified?.lineTotal;

const stockLimit = Math.min(
99,
Number(item.stock ?? 99),
Number(verified?.stock ?? 99)
);

const image = verified?.imageUrl || item.image;
const name = verified?.name || item.name;

return (
<article
className="mcha-cart-item"
key={item.id}
>
{image && (
<img src={image} alt={name} />
)}

<div className="mcha-cart-info">
<h3>{name}</h3>

<p>
{price != null
? `$${Number(price).toFixed(2)}`
: "Price pending verification"}
</p>

{verified && !verified.available && (
<p role="alert">
{verified.problem || "Product unavailable"}
</p>
)}

<div className="mcha-cart-quantity">
<button
type="button"
aria-label="Decrease quantity"
disabled={item.quantity <= 1}
onClick={() =>
setCart(
updateQuantity(
item.id,
item.quantity - 1
)
)
}
>
−
</button>

<span>{item.quantity}</span>

<button
type="button"
aria-label="Increase quantity"
disabled={
loading ||
!verified?.available ||
item.quantity >= stockLimit
}
onClick={() =>
setCart(
updateQuantity(
item.id,
item.quantity + 1
)
)
}
>
+
</button>
</div>

<button
type="button"
className="mcha-cart-remove"
onClick={() =>
setCart(removeFromCart(item.id))
}
>
Remove
</button>
</div>

<strong>
{lineTotal != null
? `$${Number(lineTotal).toFixed(2)}`
: "—"}
</strong>
</article>
);
})}
</section>

<aside className="mcha-cart-summary">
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

<div className="mcha-cart-summary-row">
<span>Subtotal</span>
<span>
{ready ? `$${subtotal.toFixed(2)}` : "—"}
</span>
</div>

<div className="mcha-cart-summary-row">
<span>Shipping</span>
<span>
{ready ? `$${shipping.toFixed(2)}` : "—"}
</span>
</div>

<hr />

<div className="mcha-cart-summary-row">
<strong>Total</strong>
<strong>
{ready ? `$${total.toFixed(2)}` : "—"}
</strong>
</div>

<button
type="button"
className="mcha-cart-checkout"
disabled={!ready}
onClick={() =>
window.location.href = "/checkout"
}
>
Proceed to Checkout
</button>

<small>
Prices and availability are verified by
the checkout service.
</small>
</aside>
</div>
</main>
);
}






