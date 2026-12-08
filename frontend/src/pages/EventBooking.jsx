import { useState } from "react";
import { checkBookingStatus, submitBooking } from "../api/eventBookings";
import { longDate } from "../utils/dates";
import "./EventBooking.css";

// Customer event booking form (SCRUM-69) and status check (SCRUM-71).
// Requests are saved by POST /api/events/bookings (SCRUM-70) and reviewed by the team on
// /admin/events. Field names match backend/controllers/eventBookingController.js.

const EVENT_TYPES = [
"Birthday Party",
"Corporate Event",
"Private Gathering",
"Pop-up Event",
"Wedding",
"Other",
];

const STATUS_LABELS = {
pending: "Pending review",
approved: "Approved",
declined: "Declined",
};

const STATUS_MESSAGES = {
pending: "Our team is reviewing your request. We'll reach out by email.",
approved: "Great news! Your event has been approved. We'll be in touch by email with the next steps.",
declined: "Sorry, we can't take this event. Please reach out if you'd like to try a different date.",
};

const initialForm = {
contactName: "",
email: "",
phone: "",
eventDate: "",
guests: "",
eventType: "",
location: "",
details: "",
};

function today() {
return new Date().toLocaleDateString("en-CA");
}

function BookingDetails({ booking }) {
return (
<div className="booking-status-card">
<div className="booking-status-heading">
<h3>Request {booking.reference}</h3>
<span className={`booking-status-badge ${booking.status}`}>
{STATUS_LABELS[booking.status] || booking.status}
</span>
</div>

<div className="booking-detail">
<strong>Name</strong>
<span>{booking.contactName}</span>
</div>

<div className="booking-detail">
<strong>Event Date</strong>
<span>{longDate(booking.eventDate)}</span>
</div>

<div className="booking-detail">
<strong>Estimated Guests</strong>
<span>{booking.guests}</span>
</div>

<div className="booking-detail">
<strong>Event Type</strong>
<span>{booking.eventType}</span>
</div>

{booking.location && (
<div className="booking-detail">
<strong>Location</strong>
<span>{booking.location}</span>
</div>
)}

{booking.details && (
<div className="booking-detail">
<strong>Additional Details</strong>
<span>{booking.details}</span>
</div>
)}
</div>
);
}

function StatusCheck() {
const params = new URLSearchParams(window.location.search);
const [reference, setReference] = useState(params.get("ref") || "");
const [email, setEmail] = useState("");
const [result, setResult] = useState(null);
const [error, setError] = useState("");
const [checking, setChecking] = useState(false);

async function handleCheck(event) {
event.preventDefault();
setChecking(true);
setError("");
setResult(null);
try {
setResult(await checkBookingStatus(reference.trim(), email.trim()));
} catch (err) {
setError(err.message || "Could not check your request. Please try again.");
} finally {
setChecking(false);
}
}

return (
<section className="event-booking-form booking-status-check" aria-labelledby="status-check-title">
<h2 id="status-check-title">Check a Request</h2>
<p className="event-booking-form-description">
Enter the reference from your confirmation and the email you used.
</p>

<form onSubmit={handleCheck}>
<div className="event-booking-grid">
<div className="event-booking-field">
<label htmlFor="status-reference">Request Reference</label>
<input
id="status-reference"
type="text"
placeholder="e.g. K7Q2M9XD"
maxLength={8}
autoCapitalize="characters"
value={reference}
onChange={(e) => setReference(e.target.value.toUpperCase())}
required
/>
</div>

<div className="event-booking-field">
<label htmlFor="status-email">Email Address</label>
<input
id="status-email"
type="email"
placeholder="you@example.com"
value={email}
onChange={(e) => setEmail(e.target.value)}
required
/>
</div>
</div>

<button type="submit" className="event-booking-button" disabled={checking}>
{checking ? "Checking..." : "Check Status"}
</button>
</form>

{error && (
<p className="event-booking-error" role="alert">
{error}
</p>
)}

{result && (
<div className="booking-status-result" aria-live="polite">
<BookingDetails booking={result} />
<div className={`booking-status-message ${result.status}`}>
<strong>Current Status: {STATUS_LABELS[result.status]}</strong>
<p>{STATUS_MESSAGES[result.status]}</p>
</div>
</div>
)}
</section>
);
}

function EventBooking() {
const [form, setForm] = useState(initialForm);
const [booking, setBooking] = useState(null);
const [error, setError] = useState("");
const [sending, setSending] = useState(false);

function handleChange(event) {
const { name, value } = event.target;

setForm((previous) => ({
...previous,
[name]: value,
}));
}

async function handleSubmit(event) {
event.preventDefault();
setSending(true);
setError("");

try {
const data = await submitBooking({ ...form, guests: Number(form.guests) });
setBooking(data.booking);
window.scrollTo({ top: 0, behavior: "smooth" });
} catch (err) {
setError(err.message || "Could not send your request. Please try again.");
} finally {
setSending(false);
}
}

function handleNewRequest() {
setForm(initialForm);
setBooking(null);
setError("");
}

return (
<div className="event-booking-page">
<header className="event-booking-header">
<a className="event-booking-logo" href="/">M.CHA</a>
<p>Matcha • Community • Experiences</p>
</header>

<main className="event-booking-container">
<div className="event-booking-intro">
<span className="event-booking-eyebrow">
EVENTS & EXPERIENCES
</span>

<h1>Book M.CHA for Your Event</h1>

<p>
Planning a celebration, gathering, or special
occasion? Tell us about your event and our team
will review your request.
</p>
</div>

{!booking ? (
<form
className="event-booking-form"
onSubmit={handleSubmit}
>
<h2>Event Booking Request</h2>

<p className="event-booking-form-description">
Fill out the details below and our team will
review your request.
</p>

<div className="event-booking-grid">
<div className="event-booking-field">
<label htmlFor="booking-name">
Full Name
</label>

<input
id="booking-name"
type="text"
name="contactName"
placeholder="Your full name"
maxLength={200}
value={form.contactName}
onChange={handleChange}
required
/>
</div>

<div className="event-booking-field">
<label htmlFor="booking-email">
Email Address
</label>

<input
id="booking-email"
type="email"
name="email"
placeholder="you@example.com"
maxLength={255}
value={form.email}
onChange={handleChange}
required
/>
</div>

<div className="event-booking-field">
<label htmlFor="booking-phone">
Phone <span className="event-booking-optional">(optional)</span>
</label>

<input
id="booking-phone"
type="tel"
name="phone"
placeholder="(916) 555-0100"
maxLength={50}
value={form.phone}
onChange={handleChange}
/>
</div>

<div className="event-booking-field">
<label htmlFor="booking-date">
Event Date
</label>

<input
id="booking-date"
type="date"
name="eventDate"
min={today()}
value={form.eventDate}
onChange={handleChange}
required
/>
</div>

<div className="event-booking-field">
<label htmlFor="booking-guests">
Estimated Guests
</label>

<input
id="booking-guests"
type="number"
name="guests"
min="1"
max="10000"
placeholder="Number of guests"
value={form.guests}
onChange={handleChange}
required
/>
</div>

<div className="event-booking-field">
<label htmlFor="booking-type">
Event Type
</label>

<select
id="booking-type"
name="eventType"
value={form.eventType}
onChange={handleChange}
required
>
<option value="">
Select an event type
</option>
{EVENT_TYPES.map((type) => (
<option key={type} value={type}>
{type}
</option>
))}
</select>
</div>

<div className="event-booking-field event-booking-full">
<label htmlFor="booking-location">
Event Location <span className="event-booking-optional">(optional)</span>
</label>

<input
id="booking-location"
type="text"
name="location"
placeholder="City or venue"
maxLength={200}
value={form.location}
onChange={handleChange}
/>
</div>

<div className="event-booking-field event-booking-full">
<label htmlFor="booking-details">
Additional Details
</label>

<textarea
id="booking-details"
name="details"
rows="5"
maxLength={5000}
placeholder="Tell us about your event and any special requests..."
value={form.details}
onChange={handleChange}
/>
</div>
</div>

{error && (
<p className="event-booking-error" role="alert">
{error}
</p>
)}

<button
type="submit"
className="event-booking-button"
disabled={sending}
>
{sending ? "Sending..." : "Send Request"}
</button>
</form>
) : (
<section className="event-booking-success">
<div className="event-booking-success-icon">
✓
</div>

<h2>Request Received</h2>

<p className="event-booking-success-description">
Thank you, {booking.contactName.split(" ")[0]}! Save your
reference <strong>{booking.reference}</strong>. You'll need it
with your email to check the status below.
</p>

<BookingDetails booking={booking} />

<div className="booking-status-message">
<strong>Current Status: {STATUS_LABELS[booking.status]}</strong>
<p>{STATUS_MESSAGES[booking.status]}</p>
</div>

<button
type="button"
className="event-booking-button"
onClick={handleNewRequest}
>
Send Another Request
</button>
</section>
)}

<StatusCheck />
</main>
</div>
);
}

export default EventBooking;
