import './HomePhotos.css'

const photos = [
  {
    src: '/images/iced-matcha-front-view.jpg',
    alt: 'Iced matcha latte with green matcha layered over milk',
    caption: 'Your daily matcha',
  },
  {
    src: '/images/matcha-whisking.jpg',
    alt: 'Matcha being whisked by hand in a ceramic bowl',
    caption: 'Whisked by hand',
  },
  {
    src: '/images/matcha-drinks-counter.jpg',
    alt: 'Two M.CHA drinks displayed on the counter',
    caption: 'Made to enjoy',
  },
]

function HomePhotos() {
  return (
    <section className="home-photos" aria-labelledby="home-photos-title">
      <div className="home-photos__heading">
        <p className="home-photos__label">A CLOSER LOOK</p>
        <h2 id="home-photos-title">The everyday moments of M.CHA</h2>
      </div>

      <div className="home-photos__grid">
        {photos.map((photo) => (
          <figure className="home-photos__item" key={photo.src}>
            <img
              src={photo.src}
              alt={photo.alt}
              loading="lazy"
              decoding="async"
            />
            <figcaption>{photo.caption}</figcaption>
          </figure>
        ))}
      </div>
    </section>
  )
}

export default HomePhotos