
import { useState } from 'react'
import Header from '../components/Header'
import '../styles/Events.css'

const sampleEvents = [
{
  id: 1,
  title: 'Matcha Tasting Experience',
  category: 'TASTING',
  date: 'December 12, 2026',
  time: '11:00 AM – 1:00 PM',
  location: 'Midtown, Sacramento',
  description:
    'Explore the rich flavors of authentic Japanese matcha and discover what makes each blend unique.',
  details: [
    'Taste and compare different matcha blends.',
    'Learn about the origins of authentic Japanese matcha.',
    'Discover differences in flavor, aroma, and texture.',
  ],
  duration: 'Approximately 2 hours',
  price: '$25 per person',
  image:
    'https://images.unsplash.com/photo-1515823064-d6e0c04616a7?w=900',
},
  {
    id: 2,
    title: 'Make Your Own Matcha Latte',
    category: 'WORKSHOP',
    date: 'December 19, 2026',
    time: '10:00 AM – 12:00 PM',
    location: 'Sacramento, CA',
    description:
      'Learn how to prepare a smooth and delicious matcha latte using traditional tools and techniques.',
    details: [
        'Learn how to whisk matcha using a traditional bamboo whisk.',
        'Prepare your own matcha latte from scratch.',
        'Explore different milk and sweetness options.',
    ],
    duration: 'Approximately 2 hours',
    price: '$30 per person',
    image:
      'https://images.unsplash.com/photo-1536256263959-770b48d82b0a?w=900',
  },
  {
    id: 3,
    title: 'Japanese Tea Gathering',
    category: 'SPECIAL EVENT',
    date: 'January 9, 2027',
    time: '1:00 PM – 3:00 PM',
    location: 'Sacramento, CA',
    description:
      'Enjoy a relaxing afternoon inspired by Japanese tea culture, community, and connection.',
    details: [
      'Experience Japanese tea culture in a relaxed setting.',
      'Learn about traditional tea preparation.',
      'Enjoy matcha with a small Japanese-inspired treat.',
    ],
    duration: 'Approximately 2 hours',
    price: '$20 per person',
    image:
      'https://images.unsplash.com/photo-1544787219-7f47ccb76574?w=900',
  },
]

function Events() {
  const [selectedEvent, setSelectedEvent] = useState(null)

  return (
    <>
      <Header />

      <main className="events-page">
        <section className="events-hero">
          <p className="events-eyebrow">M.CHA COMMUNITY</p>
          <h1>Events & Experiences</h1>
          <p>
            More than just matcha. Join us for special gatherings,
            workshops, and experiences inspired by Japanese tea culture.
          </p>
        </section>

        <section className="events-content">
          <div className="events-section-heading">
            <div>
              <p className="events-eyebrow">WHAT'S HAPPENING</p>
              <h2>Upcoming Events</h2>
            </div>
            <span>{sampleEvents.length} EVENTS</span>
          </div>

          <div className="events-grid">
            {sampleEvents.map((event) => (
              <article className="event-card" key={event.id}>
                <div className="event-image">
                  <img src={event.image} alt={event.title} />
                  <span className="event-category">
                    {event.category}
                  </span>
                </div>

                <div className="event-info">
                  <p className="event-date">{event.date}</p>
                  <h3>{event.title}</h3>
                  <p className="event-description">
                    {event.description}
                  </p>

                  <div className="event-details">
                    <p>◷ {event.time}</p>
                    <p>⌖ {event.location}</p>
                  </div>

                  <button
                    className="event-button"
                    onClick={() => setSelectedEvent(event)}
                  >
                    Learn More
                  </button>
                </div>
              </article>
            ))}
          </div>
        </section>

        <section className="events-bottom">
          <p className="events-eyebrow">STAY CONNECTED</p>
          <h2>Let's share a cup of matcha.</h2>
          <p>
            Follow our journey and stay updated on upcoming
            M.CHA experiences.
          </p>
          <a
            href="https://www.instagram.com/"
            target="_blank"
            rel="noreferrer"
          >
            FOLLOW US ON INSTAGRAM
          </a>
        </section>
      </main>

      {selectedEvent && (
        <div
          className="event-modal-overlay"
          onClick={() => setSelectedEvent(null)}
        >
          <div
            className="event-modal"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              className="event-modal-close"
              onClick={() => setSelectedEvent(null)}
              aria-label="Close"
            >
              ×
            </button>

            <img
              className="event-modal-image"
              src={selectedEvent.image}
              alt={selectedEvent.title}
            />

            <div className="event-modal-content">
              <p className="events-eyebrow">
                {selectedEvent.category}
              </p>

              <h2>{selectedEvent.title}</h2>

              <p className="event-modal-description">
                {selectedEvent.description}
              </p>

              <h3 className="event-modal-subheading">What to Expect</h3>

              <ul className="event-modal-list">
                {selectedEvent.details.map((detail, index) => (
                    <li key={index}>{detail}</li>
                ))}
              </ul>

              <div className="event-modal-details">
                <p>
                  <strong>Date:</strong> {selectedEvent.date}
                </p>
                <p>
                  <strong>Time:</strong> {selectedEvent.time}
                </p>
                <p>
                  <strong>Location:</strong> {selectedEvent.location}
                </p>
                <p>
                    <strong>Duration:</strong> {selectedEvent.duration}
                </p>
                <p>
                    <strong>Price:</strong> {selectedEvent.price}
                </p>
              </div>

              <button
                className="event-button"
                onClick={() => setSelectedEvent(null)}
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  )
}

export default Events
