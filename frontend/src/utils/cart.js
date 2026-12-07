const CART_KEY = "mcha_cart";

function isValidId(id) {
return Number.isSafeInteger(Number(id)) && Number(id) > 0;
}

export function getCart() {
try {
const items = JSON.parse(
sessionStorage.getItem(CART_KEY) || "[]"
);

if (!Array.isArray(items)) return [];

return items
.filter(item =>
item &&
isValidId(item.id) &&
Number.isFinite(Number(item.price)) &&
Number(item.price) >= 0 &&
Number.isInteger(Number(item.quantity)) &&
Number(item.quantity) > 0
)
.map(item => ({
...item,
id: Number(item.id),
price: Number(item.price),
quantity: Number(item.quantity)
}));
} catch {
return [];
}
}

export function saveCart(items) {
sessionStorage.setItem(
CART_KEY,
JSON.stringify(items)
);
}

export function addToCart(product) {
const cart = getCart();

const id = Number(product.id);
const price = Number(product.price);
const stock = Number(product.stock);

if (
!isValidId(product.id) ||
!Number.isFinite(price) ||
price < 0 ||
!Number.isInteger(stock) ||
stock <= 0
) {
return cart;
}

const existing = cart.find(
item => item.id === id
);

if (existing) {
existing.name = product.name;
existing.price = price;
existing.image = product.image || product.imageUrl || "";
existing.stock = stock;

existing.quantity = Math.min(
existing.quantity + 1,
stock
);
} else {
cart.push({
id,
name: product.name,
price,
image: product.image || product.imageUrl || "",
stock,
quantity: 1
});
}

saveCart(cart);
return cart;
}

export function updateQuantity(id, quantity) {
const requested = Number(quantity);

if (!Number.isFinite(requested)) {
return getCart();
}

const cart = getCart().map(item => {
if (item.id !== Number(id)) return item;

const stock = Number(item.stock);

if (!Number.isInteger(stock) || stock <= 0) {
return item;
}

return {
...item,
quantity: Math.min(
stock,
Math.max(1, Math.floor(requested))
)
};
});

saveCart(cart);
return cart;
}

export function removeFromCart(id) {
const cart = getCart().filter(
item => item.id !== Number(id)
);

saveCart(cart);
return cart;
}

export function clearCart() {
saveCart([]);
}

export function getSubtotal(cart) {
return cart.reduce(
(total, item) =>
total + Number(item.price) * item.quantity,
0
);
}
