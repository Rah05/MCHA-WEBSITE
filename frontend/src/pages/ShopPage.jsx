import { useEffect, useMemo, useState } from "react";
import { getProducts } from "../api/products";
import { addToCart, getCart } from "../utils/cart";
import "./Shop.css";

export default function Shop() {
const [products, setProducts] = useState([]);
const [cart, setCart] = useState(getCart);
const [loading, setLoading] = useState(true);
const [error, setError] = useState("");
const [message, setMessage] = useState("");

const [search, setSearch] = useState("");
const [category, setCategory] = useState("All");
const [availability, setAvailability] = useState("all");
const [sort, setSort] = useState("default");

useEffect(() => {
let active = true;

async function loadProducts() {
try {
setLoading(true);
setError("");

const data = await getProducts();

if (!Array.isArray(data.products)) {
throw new Error("Invalid product response.");
}

const catalog = data.products.map(product => ({
...product,
price: Number(product.price),
stock: product.stockLabel != null
? 99
: Math.max(0, Math.min(99, Number(product.stock) || 0)),
category: product.category || "Other",
description: product.description || ""
}));

if (active) setProducts(catalog);
} catch (err) {
if (active) {
setError(err.message || "Unable to load products.");
}
} finally {
if (active) setLoading(false);
}
}

loadProducts();

return () => {
active = false;
};
}, []);

const cartCount = cart.reduce(
(total, item) => total + item.quantity,
0
);

function handleAdd(product) {
const existing = getCart().find(
item => String(item.id) === String(product.id)
);

if ((existing?.quantity || 0) >= product.stock) {
setMessage("Available quantity limit reached.");
return;
}

const updatedCart = addToCart({
id: product.id,
name: product.name,
price: product.price,
image: product.imageUrl || "",
stock: product.stock
});

setCart(updatedCart);
setMessage(`${product.name} added to cart.`);
}

const categories = useMemo(
() => ["All", ...new Set(products.map(p => p.category))],
[products]
);

const filteredProducts = useMemo(() => {
let results = products.filter(product => {
const query = search.trim().toLowerCase();

const matchesSearch =
product.name.toLowerCase().includes(query) ||
product.description.toLowerCase().includes(query) ||
product.category.toLowerCase().includes(query);

const matchesCategory =
category === "All" ||
product.category === category;

const matchesAvailability =
availability === "all" ||
(availability === "in-stock" && product.stock > 0) ||
(availability === "sold-out" && product.stock <= 0);

return (
matchesSearch &&
matchesCategory &&
matchesAvailability
);
});

if (sort === "price-low") {
results.sort((a, b) => a.price - b.price);
} else if (sort === "price-high") {
results.sort((a, b) => b.price - a.price);
} else if (sort === "name") {
results.sort((a, b) => a.name.localeCompare(b.name));
}

return results;
}, [products, search, category, availability, sort]);

const resetFilters = () => {
setSearch("");
setCategory("All");
setAvailability("all");
setSort("default");
};

return (
<main className="mcha-shop">
<header className="mcha-shop__header">
<div className="mcha-shop__nav">
<a href="/" className="mcha-shop__logo">
M.CHA
</a>

<span>FRESH MATCHA • MADE WITH LOVE</span>

<a
href="/cart"
style={{
color: "inherit",
fontWeight: "bold"
}}
>
View Cart ({cartCount})
</a>
</div>

<div className="mcha-shop__hero">
<span className="mcha-shop__eyebrow">
WELCOME TO OUR MENU
</span>

<h1>
Find your perfect <em>matcha.</em>
</h1>

<p>
Explore our drinks and treats, discover your
favorites, and see what's currently available.
</p>
</div>
</header>

<section
className="mcha-shop__content"
aria-label="Browse products"
>
<div className="mcha-shop__toolbar">
<label className="mcha-shop__search">
<span>Search products</span>

<input
type="search"
placeholder="Search matcha, drinks, treats..."
value={search}
onChange={e => setSearch(e.target.value)}
/>
</label>

<label className="mcha-shop__select">
<span>Availability</span>

<select
value={availability}
onChange={e => setAvailability(e.target.value)}
>
<option value="all">All products</option>
<option value="in-stock">Available now</option>
<option value="sold-out">Sold out</option>
</select>
</label>

<label className="mcha-shop__select">
<span>Sort by</span>

<select
value={sort}
onChange={e => setSort(e.target.value)}
>
<option value="default">Featured</option>
<option value="price-low">
Price: low to high
</option>
<option value="price-high">
Price: high to low
</option>
<option value="name">Name: A to Z</option>
</select>
</label>
</div>

<div
className="mcha-shop__categories"
aria-label="Product categories"
>
{categories.map(item => (
<button
key={item}
type="button"
className={category === item ? "active" : ""}
aria-pressed={category === item}
onClick={() => setCategory(item)}
>
{item}
</button>
))}
</div>

<p role="status" style={{ color: "#345443" }}>
{message}
</p>

<div className="mcha-shop__results">
<p>
Showing <strong>{filteredProducts.length}</strong>
{" "}of{" "}
<strong>{products.length}</strong> products
</p>

<button type="button" onClick={resetFilters}>
Clear filters
</button>
</div>

{loading ? (
<div className="mcha-shop__empty">
<h2>Loading products...</h2>
<p>Discovering our latest matcha selection.</p>
</div>
) : error ? (
<div className="mcha-shop__empty">
<h2>Unable to load products</h2>
<p role="alert">{error}</p>

<button
type="button"
onClick={() => window.location.reload()}
>
Try again
</button>
</div>
) : filteredProducts.length === 0 ? (
<div className="mcha-shop__empty">
<h2>No products found</h2>
<p>Try another search or reset your filters.</p>

<button type="button" onClick={resetFilters}>
Show all products
</button>
</div>
) : (
<div className="mcha-shop__grid">
{filteredProducts.map(product => {
const soldOut = product.stock <= 0;

const lowStock =
product.stockLabel == null &&
product.stock > 0 &&
product.stock <= 5;

const quantityInCart =
cart.find(
item =>
String(item.id) === String(product.id)
)?.quantity || 0;

const stockLimit =
quantityInCart >= product.stock;

return (
<article
className="mcha-shop__card"
key={product.id}
>
<div className="mcha-shop__image">
{product.imageUrl ? (
<img
src={product.imageUrl}
alt={product.name}
style={{
width: "100%",
height: "100%",
objectFit: "cover"
}}
/>
) : (
<span aria-hidden="true">🍵</span>
)}

<div
className={`mcha-shop__badge ${
soldOut
? "sold-out"
: lowStock
? "low-stock"
: "in-stock"
}`}
>
{soldOut
? "Sold out"
: product.stockLabel
? product.stockLabel
: lowStock
? "Low stock"
: "In stock"}
</div>
</div>

<div className="mcha-shop__card-body">
<span className="mcha-shop__category">
{product.category}
</span>
<h2><a href={`/products/${product.id}`}>{product.name}</a></h2>
<p>{product.description}</p>

<div className="mcha-shop__card-bottom">
<strong>
${product.price.toFixed(2)}
</strong>

<span
className={
soldOut ? "unavailable" : "available"
}
>
{soldOut
? "Currently unavailable"
: product.stockLabel
? product.stockLabel
: lowStock
? `Only ${product.stock} left`
: "Available"}
</span>
</div>

<button
type="button"
className="mcha-shop__add"
disabled={soldOut || stockLimit}
onClick={() => handleAdd(product)}
>
{soldOut
? "Sold Out"
: stockLimit
? "Quantity Limit Reached"
: "Add to Cart"}
</button>
</div>
</article>
);
})}
</div>
)}
</section>

<footer className="mcha-shop__footer">
M.CHA • FOLLOW THE MATCHA
</footer>
</main>
);
}
