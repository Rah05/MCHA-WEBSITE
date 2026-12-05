import { useEffect, useState } from "react";
import { quoteCart } from "../api/checkout";

export function useCartQuote(cart) {
const [result, setResult] = useState(null);
const [attempt, setAttempt] = useState(0);

useEffect(() => {
let active = true;

if (!cart.length) {
return;
}

async function loadQuote() {
try {
const data = await quoteCart(cart);

if (!Array.isArray(data.items)) {
throw new Error("Invalid cart response.");
}

const problems = data.items
.filter(item => !item.available)
.map(item =>
`${item.name || "Product"}: ${
item.problem || "Unavailable"
}`
);

if (active) {
setResult({
cart,
attempt,
quote: data,
error: data.ok
? ""
: problems.join(". ") || "Some products are unavailable."
});
}
} catch (err) {
if (active) {
setResult({
cart,
attempt,
quote: null,
error: err.message || "Unable to verify cart."
});
}
}
}

loadQuote();

return () => {
active = false;
};
}, [cart, attempt]);

const current =
result?.cart === cart &&
result?.attempt === attempt;

const quote = current ? result.quote : null;
const error = current ? result.error : "";
const loading = cart.length > 0 && !current;

return {
quote,
loading,
error,
ready: Boolean(
cart.length && quote?.ok && !loading && !error
),
subtotal: Number(quote?.subtotal || 0),
shipping: Number(quote?.shipping || 0),
total: Number(quote?.total || 0),
refresh: () => setAttempt(value => value + 1)
};
}



