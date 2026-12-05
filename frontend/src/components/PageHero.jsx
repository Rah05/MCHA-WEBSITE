import '../styles/tokens.css'
import '../styles/sections.css'

function PageHero({ eyebrow, title, intro, children }) {
  return (
    <section className="page-hero">
      <div className="page-hero__inner">
        {eyebrow && <p className="eyebrow">{eyebrow}</p>}
        <h1>{title}</h1>
        {intro && <p className="page-hero__intro">{intro}</p>}
        {children}
      </div>
    </section>
  )
}

export default PageHero