// Same markup and classes as the footer on Home (styles live in index.css), plus
// TEA INFO and the contact details from the current site.
function Footer() {
  return (
    <footer className="footer">
      <div className="footer-brand">
        <h2>M.CHA</h2>
        <p>Matcha, rooted in tradition.</p>
        <p>From Kyoto to Sacramento.</p>
      </div>

      <div className="footer-links">
        <a href="/shop">SHOP</a>
        <a href="/wholesale">WHOLESALE</a>
        <a href="/schedule">SCHEDULE</a>
        <a href="/events">EVENTS</a>
        <a href="/tea-info">TEA INFO</a>
        <a href="/about">ABOUT</a>
      </div>

      <div className="footer-contact footer-contact--stack">
        <h3>CONTACT</h3>
        <a href="mailto:m.cha.stand25@gmail.com">m.cha.stand25@gmail.com</a>
        <a href="https://www.instagram.com/m.cha_stand" target="_blank" rel="noreferrer">INSTAGRAM</a>
        <a href="https://www.tiktok.com/@m.cha_stand2025" target="_blank" rel="noreferrer">TIKTOK</a>
      </div>

      <div className="footer-bottom">
        <p>© 2026 M.CHA. All rights reserved.</p>
      </div>
    </footer>
  )
}

export default Footer