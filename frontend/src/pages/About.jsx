import { useEffect } from 'react'
import Header from '../components/Header'
import Footer from '../components/Footer'
import PageHero from '../components/PageHero'
import MediaFrame from '../components/MediaFrame'
import Button from '../components/ui/Button'
import { ABOUT_HERO, ABOUT_STORY, ABOUT_LOCATIONS, SOCIALS } from '../data/about'
import '../styles/tokens.css'
import '../styles/sections.css'
import './About.css'

function About() {
  useEffect(() => {
    document.title = 'About Us – M.CHA'
  }, [])

  return (
    <>
      <Header />

      <PageHero eyebrow={ABOUT_HERO.eyebrow} title={ABOUT_HERO.title} intro={ABOUT_HERO.intro} />

      <div className="about-banner">
        <MediaFrame src={ABOUT_HERO.image.src} alt={ABOUT_HERO.image.alt} ratio="21 / 9" />
      </div>

      <main>
        {ABOUT_STORY.map((block, index) => {
          const hasImage = Boolean(block.image)
          // Alternate the photo side across blocks that have a photo; text-only blocks
          // always get the sand background so the page still reads as alternating bands.
          const imageBlocksBefore = ABOUT_STORY.slice(0, index).filter((b) => b.image).length
          const flip = hasImage && imageBlocksBefore % 2 === 1
          const alt = index % 2 === 1

          return (
            <section key={block.id} id={block.id} className={`section${alt ? ' section--alt' : ''}`}>
              <div
                className={`section__inner${hasImage ? ' split' : ' about-textonly'}${
                  flip ? ' split--reverse' : ''
                }`}
              >
                <div>
                  <h2 className="section__title">{block.title}</h2>
                  <div className="prose">
                    <p>{block.text}</p>
                  </div>
                  {block.action && (
                    <div className="about-action">
                      <Button href={block.action.href}>{block.action.label}</Button>
                    </div>
                  )}
                </div>
                {hasImage && <MediaFrame src={block.image.src} alt={block.image.alt} ratio="4 / 3" />}
              </div>
            </section>
          )
        })}

        <section className="section section--dark" id="contact">
          <div className="section__inner">
            <p className="eyebrow">COME SAY HELLO</p>
            <h2 className="section__title">Find us</h2>

            <div className="location-grid">
              {ABOUT_LOCATIONS.map((place) => (
                <address className="location-card" key={place.name}>
                  <h3>{place.name}</h3>
                  {place.lines.map((line) => (
                    <p key={line}>{line}</p>
                  ))}
                  <a href={`mailto:${place.email}`}>{place.email}</a>
                </address>
              ))}
            </div>

            <div className="btn-row">
              {SOCIALS.map((social) => (
                <Button key={social.label} href={social.href} variant="secondary" target="_blank" rel="noreferrer">
                  {social.label}
                </Button>
              ))}
            </div>
          </div>
        </section>
      </main>

      <Footer />
    </>
  )
}

export default About