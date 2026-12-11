// Temporary Tea Info text, combined & copied from old website. 
// Images currently hotlinked from current Shopify store.
// Note: Replace with new images through frontend/public/images/ and edit paths here.

const CDN = 'https://mcha.online/cdn/shop/articles'

export const JUMP_LINKS = [
  { id: 'what-is-matcha', label: 'What is Matcha?' },
  { id: 'what-is-hojicha', label: 'What is Hojicha?' },
  { id: 'how-to-drink', label: 'How to Drink Matcha' },
  { id: 'varieties', label: 'Our Varieties' },
]

export const MATCHA = {
  id: 'what-is-matcha',
  eyebrow: 'The basics',
  title: 'What is Matcha?',
  paragraphs: [
    'Matcha is made of dried tencha: tea leaves grown in the shade to develop their flavor, then ground into a fine powder.',
    'There are two types of matcha, Culinary and Ceremonial grade. Ceremonial grade has a much deeper green color and an overall better taste than Culinary grade. All of the matcha we offer is Ceremonial grade.',
    'You may notice our matcha is “Single Origin.” This means it uses only one variety of tea leaf and can be traced back to one farm within the Uji region of Japan.',
  ],
  facts: [
    { label: 'Grade', value: 'Ceremonial' },
    { label: 'Origin', value: 'Uji, Japan' },
    { label: 'Sourcing', value: 'Single origin' },
  ],
  image: {
    src: `${CDN}/IMG_0661_3_34273ce4-adae-426b-b15d-c2827d3b29ee.jpg?v=1780618567&width=1100`,
    alt: 'Matcha powder prepared with a bamboo whisk',
  },
  image: {
  src: '/images/matcha-powder-bamboo-scoop.jpg',
  alt: 'Matcha powder measured with a bamboo scoop',
},
}

export const HOJICHA = {
  id: 'what-is-hojicha',
  eyebrow: 'The roasted one',
  title: 'What is Hojicha?',
  paragraphs: [
    'Hojicha is a roasted tea that originated in Kyoto, Japan. It is made by slowly roasting tea leaves, stems, stalks, and twigs, which gives it a nutty, earthy, and sweet flavor.',
    'Using the stems, stalks, and twigs began as a way for tea merchants to make use of leftover parts of the tea plant.',
    'Hojicha can be loose-leaf tea or ground into a fine powder like matcha. Whichever kind you have, we are sure you will enjoy this roasted tea.',
  ],
  facts: [
    { label: 'Origin', value: 'Kyoto, Japan' },
    { label: 'Flavor', value: 'Nutty, earthy, sweet' },
    { label: 'Forms', value: 'Loose-leaf or powder' },
  ],
  image: {
    src: `${CDN}/IMG_0619_0ce29f29-7ebe-41d0-b9de-f71f1f953557.jpg?v=1780618611&width=1100`,
    alt: 'Hojicha, Japanese roasted tea',
  },
  image: {
  src: '/images/hojicha-pour.jpg',
  alt: 'Hojicha being poured during drink preparation',
},
}

export const HOW_TO_DRINK = {
  id: 'how-to-drink',
  eyebrow: 'Preparation',
  title: 'How to Drink Matcha',
  intro: [
    'Matcha is enjoyed in many forms, from creamy ice creams to beautiful baked goods. There is no end to what you can do with it.',
    'Traditionally, matcha was prepared in two ways: koicha and usucha. The key difference is the ratio of matcha to water. Whisk either one until a layer of foam forms on top.',
  ],
  image: {
    src: `${CDN}/Shop_Fresh-Ground_Matcha_Tea_Ooika_e319fded-d42e-4a17-95e1-af428de27f72.jpg?v=1780621090&width=1100`,
    alt: 'Freshly ground matcha tea',
  },
  methods: [
    {
      name: 'Koicha',
      kanji: '濃茶',
      meaning: 'Thick tea',
      matcha: '2 g',
      water: '35 ml',
      note: 'Reserved for special occasions like tea ceremonies. The high concentration lets you taste all the subtle notes of a matcha.',
    },
    {
      name: 'Usucha',
      kanji: '薄茶',
      meaning: 'Thin tea',
      matcha: '1 g',
      water: '70 ml',
      note: 'The tea most commonly drunk in day-to-day life. If you are looking for a relaxing tea experience, we recommend usucha.',
    },
  ],
  image: {
  src: '/images/matcha-whisking-outdoors.jpg',
  alt: 'A bamboo whisk held above a bowl of matcha outdoors',
},
}