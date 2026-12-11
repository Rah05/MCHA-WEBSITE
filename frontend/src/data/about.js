// Temporary About text, combined & copied from old website. 
// Images currently hotlinked from current Shopify store.
// Note: Replace with new images through frontend/public/images/ and edit paths here.

const CDN = 'https://mcha.online/cdn/shop/files'

export const ABOUT_HERO = {
  eyebrow: 'About Us',
  title: 'Born in Kyoto, Japan, shared with the world.',
  intro:
    'M.CHA is dedicated to bringing you high quality Japanese goods that embody the word “Wanobi,” or Japanese beauty. We work hard to curate nothing but the best artisanal products that Japan has to offer.',
  image: {
    src: `${CDN}/Unknown_3.jpg?v=1777533665&width=1500`,
    alt: 'Matcha and Japanese tea tools from M.CHA',
  },
}

export const ABOUT_STORY = [
  {
    id: 'mcha-x-wanobi',
    title: 'M.CHA × Wanobi House',
    text: 'This website unites curated crafts from Wanobi House in Kyoto with matcha products from M.CHA, offering a shared experience rooted in Japanese craftsmanship and aesthetics.',
    image: {
      src: `${CDN}/C08B28C4-9777-4078-9520-DECC96DBD743.jpg?v=1777527728&width=1500`,
      alt: 'M.CHA and Wanobi House',
    },
  },
  {
    id: 'mcha-stand',
    title: 'What is M.CHA Stand',
    text: 'M.CHA Stand is a matcha pop-up company rooted in Japanese craftsmanship and atmosphere, expanding from California to the world.',
    image: {
      src: '/images/mcha-stand-portrait.jpg',
      alt: 'A portrait beside the M.CHA mobile stand',
    },
    action: { label: 'FIND A POP-UP', href: '/schedule' },
  },
  {
    id: 'wanobi-house',
    title: 'What is Wanobi House',
    text: 'Wanobi House is a platform that brings Japanese craftsmanship and innovation to the world. Bridging timeless aesthetics with modern sensibilities, we create new value that transcends generations.',
    image: {
      src: `${CDN}/M_CHA.CUP.chasenB.png?v=1776072608&width=1100`,
      alt: 'A matcha cup and bamboo whisk',
    },
  },
]

export const ABOUT_LOCATIONS = [
  {
    name: 'M.CHA',
    lines: ['Sacramento', 'California 95825', 'United States of America'],
    email: 'm.cha.stand25@gmail.com',
  },
  {
    name: 'Wanobi House LLC',
    lines: ['Kita-ku, Kyoto 603-8345', 'Japan'],
    email: 'info@wanobihouse.com',
  },
]

export const SOCIALS = [
  { label: 'INSTAGRAM', href: 'https://www.instagram.com/m.cha_stand' },
  { label: 'TIKTOK', href: 'https://www.tiktok.com/@m.cha_stand2025' },
]