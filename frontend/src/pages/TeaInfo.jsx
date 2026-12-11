import { useEffect } from 'react'
import Header from '../components/Header'
import Footer from '../components/Footer'
import PageHero from '../components/PageHero'
import MediaFrame from '../components/MediaFrame'
import Button from '../components/ui/Button'
import { JUMP_LINKS, MATCHA, HOJICHA, HOW_TO_DRINK } from '../data/teaInfo'
import { teaVarieties } from '../data/teaVarieties'
import '../styles/tokens.css'
import '../styles/sections.css'
import './TeaInfo.css'

// One tea explainer: text + quick facts on one side, photo on the other.
function TeaSection({ data, alt = false, reverse = false }) {
  return (
    <section id={data.id} className={`section${alt ? ' section--alt' : ''}`}>
      <div className={`section__inner split${reverse ? ' split--reverse' : ''}`}>
        <div>
          <p className="eyebrow">{data.eyebrow}</p>
          <h2 className="section__title">{data.title}</h2>
          <div className="prose">
            {data.paragraphs.map((text) => (
              <p key={text}>{text}</p>
            ))}
          </div>
          <dl className="facts">
            {data.facts.map((fact) => (
              <div className="fact" key={fact.label}>
                <dt>{fact.label}</dt>
                <dd>{fact.value}</dd>
              </div>
            ))}
          </dl>
        </div>
        <MediaFrame src={data.image.src} alt={data.image.alt} ratio="4 / 5" />
      </div>
    </section>
  )
}

function VarietyCard({ variety }) {
  const meta = [variety.origin, variety.cultivar, variety.grade].filter(Boolean)

  return (
    <article className="variety-card">
      <MediaFrame
        src={variety.image?.src}
        alt={variety.image?.alt || variety.name}
        label={variety.name}
        ratio="4 / 3"
      />
      <div className="variety-card__body">
        {meta.length > 0 && <p className="variety-card__meta">{meta.join(' · ')}</p>}
        <h3>{variety.name}</h3>
        {variety.description && <p className="variety-card__text">{variety.description}</p>}
        {variety.flavorNotes?.length > 0 && (
          <ul className="variety-card__notes" aria-label="Flavor notes">
            {variety.flavorNotes.map((note) => (
              <li key={note}>{note}</li>
            ))}
          </ul>
        )}
        {variety.productId && (
          <a className="variety-card__link" href={`/products/${variety.productId}`}>
            VIEW PRODUCT →
          </a>
        )}
      </div>
    </article>
  )
}

function TeaInfo() {
  useEffect(() => {
    document.title = 'Tea Info – M.CHA'
  }, [])

  return (
    <>
      <Header />

      <PageHero
        eyebrow="Tea Info"
        title="Know your tea."
        intro="Where matcha and hojicha come from, how to prepare them, and the varieties we carry."
      />

      <nav className="jump-nav" aria-label="On this page">
        {JUMP_LINKS.map((link) => (
          <a key={link.id} href={`#${link.id}`}>{link.label}</a>
        ))}
      </nav>

      <main>
        <TeaSection data={MATCHA} />
        <TeaSection data={HOJICHA} alt reverse />

        <section id={HOW_TO_DRINK.id} className="section">
          <div className="section__inner">
            <div className="split how-intro">
              <MediaFrame src={HOW_TO_DRINK.image.src} alt={HOW_TO_DRINK.image.alt} ratio="1 / 1" />
              <div>
                <p className="eyebrow">{HOW_TO_DRINK.eyebrow}</p>
                <h2 className="section__title">{HOW_TO_DRINK.title}</h2>
                <div className="prose">
                  {HOW_TO_DRINK.intro.map((text) => (
                    <p key={text}>{text}</p>
                  ))}
                </div>
              </div>
            </div>

            <div className="method-grid">
              {HOW_TO_DRINK.methods.map((method) => (
                <article className="method-card" key={method.name}>
                  <p className="method-card__kanji" lang="ja">{method.kanji}</p>
                  <h3>{method.name} <span>· {method.meaning}</span></h3>
                  <p className="method-card__ratio">
                    <strong>{method.matcha}</strong> matcha <i aria-hidden="true">+</i> <strong>{method.water}</strong> hot water
                  </p>
                  <p>{method.note}</p>
                </article>
              ))}
            </div>
          </div>
        </section>

        <section id="varieties" className="section section--alt">
          <div className="section__inner">
            <div className="section__head">
              <p className="eyebrow">The collection</p>
              <h2 className="section__title">Our Matcha Varieties</h2>
              <p className="section__lede">
                Every matcha we offer is Ceremonial grade. We add new varieties here as they arrive.
              </p>
            </div>

            {teaVarieties.length > 0 ? (
              <div className="variety-grid">
                {teaVarieties.map((variety) => (
                  <VarietyCard key={variety.id} variety={variety} />
                ))}
              </div>
            ) : (
              <div className="variety-empty">
                <h3>New varieties coming soon</h3>
                <p>Our first matcha varieties will be listed here shortly. In the meantime, browse what is in the shop.</p>
                <Button href="/shop">SHOP MATCHA</Button>
              </div>
            )}
          </div>
        </section>

        <section className="section section--dark">
          <div className="section__inner">
            <p className="eyebrow">FIND YOUR DAILY RITUAL</p>
            <h2 className="section__title">Taste it for yourself.</h2>
            <p className="section__lede">Matcha and hojicha, straight from Kyoto to Sacramento.</p>
            <div className="btn-row">
              <Button href="/shop">SHOP M.CHA</Button>
              <Button href="/schedule" variant="secondary">FIND A POP-UP</Button>
            </div>
          </div>
        </section>
      </main>

      <Footer />
    </>
  )
}

export default TeaInfo