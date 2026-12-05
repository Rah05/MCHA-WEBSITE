// Matcha varieties shown in the "Our Varieties" section of /tea-info.
//
// TO ADD A VARIETY: copy the template below, paste it inside the array, fill it in.
// Only `id` and `name` are required; any field left out is simply not shown.
//
//   {
//     id: 'uji-single-origin',            // unique, lowercase, no spaces
//     name: 'Uji Single Origin',
//     origin: 'Uji, Kyoto',               // region / farm
//     cultivar: 'Okumidori',              // tea leaf variety
//     grade: 'Ceremonial',
//     flavorNotes: ['Sweet', 'Smooth', 'Umami'],
//     description: 'One or two sentences from the client.',
//     image: { src: '/images/uji.jpg', alt: 'Uji matcha in a chawan' },
//     productId: 12,                      // id from the products table → adds a "View product" link
//   },
//
// Put image files in frontend/public/images/ and reference them as '/images/<file>'.
// Newest first looks best: new entries go at the top of the list.

export const teaVarieties = []