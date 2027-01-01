export const COLLECTIONS = [
  {
    id: 'the-bouquets',
    label: 'The Bouquets',
    description: 'Signature handcrafted flower bouquets.',
  },
  {
    id: 'la-collection-galerie',
    label: 'La Collection Galerie',
    description: 'Museum masterpieces, reimagined in seasonal flowers.',
  },
  {
    id: 'the-everlasting',
    label: 'The Everlasting',
    description: 'Preserved and dried floral arrangements.',
  },
  {
    id: 'the-botanical-art',
    label: 'The Botanical Art',
    description:
      'Preserved flower frames, slate-mounted floral artworks and decorative botanical pieces.',
  },
];

export function getPopulatedCollections(products) {
  const populated = new Set(
    products.map((p) => p.collection || 'the-bouquets'),
  );
  return COLLECTIONS.filter((col) => populated.has(col.id));
}

export const CATEGORIES = [
  { id: 'all', label: 'All Bouquets' },
  { id: 'la-collection-galerie', label: 'La Collection Galerie' },
  { id: 'pastel-blues', label: 'Pastel Blues' },
  { id: 'blush-peach', label: 'Blush & Peach' },
  { id: 'statement', label: 'Statement' },
  { id: 'hand-tied', label: 'Hand-Tied' },
];

export const OCCASIONS = [
  { id: 'all', label: 'All Occasions' },
  { id: 'romantic', label: 'Romantic & Anniversary' },
  { id: 'birthday', label: 'Birthday' },
  { id: 'celebration', label: 'Graduation & Opening' },
  { id: 'appreciation', label: 'Thank You & Care' },
  { id: 'everyday', label: 'Everyday Surprise' },
];

export const BOUQUETS = [
  {
    id: 'blush-and-sky',
    name: 'Blush & Sky',
    subtitle: 'Garden Roses & Sky Delphiniums',
    price: 78,
    deluxePrice: 108,
    category: 'blush-peach',
    occasionIds: ['romantic', 'birthday', 'everyday'],
    tags: ['Romantic', 'Best Seller'],
    badge: 'Best Seller',
    palette: ['#F2A2B8', '#A6C4E8', '#D8C2B0', '#B9CEBC'],
    dimensions: '38 cm W × 52 cm H',
    wrapping: 'Sculpted warm nude matte wrap with pale sage satin ribbon',
    description:
      'Soft blush garden roses and airy sky-blue delphiniums arranged in sweeping warm-beige architectural paper, finished with a flowing sage-green satin bow.',
    meaning:
      'Blush garden roses symbolize tender admiration and grace, while sky-blue delphiniums represent open skies, serenity, and heartfelt encouragement.',
    occasions: [
      'Romantic anniversaries & date nights',
      'Birthdays & thoughtful everyday surprises',
      'Bridal showers & milestone celebrations',
    ],
    stems: [
      'Blush Pink Garden Roses',
      'Sky-Blue Delphiniums',
      'Soft Pink Spray Roses',
      'Delicate Seeded Foliage',
    ],
    images: {
      front: '/images/bouquets/blush-and-sky/front.jpg',
      side: '/images/bouquets/blush-and-sky/side.jpg',
      back: '/images/bouquets/blush-and-sky/back.jpg',
      model: '/images/bouquets/blush-and-sky/model.jpg',
    },
  },
  {
    id: 'powder-mist',
    name: 'Powder Mist',
    subtitle: 'Cream Roses & Powder-Blue Tulips',
    price: 84,
    deluxePrice: 116,
    category: 'pastel-blues',
    occasionIds: ['appreciation', 'birthday', 'celebration'],
    tags: ['Serene', 'New'],
    badge: 'New Arrival',
    palette: ['#F5F2EA', '#AFC8E4', '#D9DFEE', '#8BAAD0'],
    dimensions: '40 cm W × 50 cm H',
    wrapping: 'Layered perforated powder-blue & crinkled embossed white wrap',
    description:
      'An ethereal cloud of creamy white roses, ruffled lisianthus, fragrant stock, and a powder-blue tinted tulip nestled in layered textured paper and cascading blue ribbons.',
    meaning:
      'Cream roses and white lisianthus express sincere devotion and calm elegance, paired with powder-blue tulips symbolizing peace and fresh beginnings.',
    occasions: [
      'New home, new baby & fresh beginnings',
      'Refined thank-you & appreciation gifts',
      'Quiet luxury birthdays & dinner hosts',
    ],
    stems: [
      'Creamy White Roses',
      'Powder-Blue Tinted Tulip',
      'White Lisianthus & Stock',
      'Wispy Bleached Fern',
    ],
    images: {
      front: '/images/bouquets/powder-mist/front.jpg',
      side: '/images/bouquets/powder-mist/side.jpg',
      back: '/images/bouquets/powder-mist/back.jpg',
    },
  },
  {
    id: 'bluebell-gingham',
    name: 'Bluebell Gingham',
    subtitle: 'White Magnolias & Pastel Hydrangeas',
    price: 82,
    deluxePrice: 112,
    category: 'pastel-blues',
    occasionIds: ['birthday', 'celebration', 'everyday'],
    tags: ['Playful', 'Signature'],
    badge: 'Studio Favorite',
    palette: ['#FFFFFF', '#9AC2E6', '#C9BBE3', '#6E95B8'],
    dimensions: '42 cm W × 54 cm H',
    wrapping: 'Pastel blue gingham inner wrap, crisp white outer wrap & twin satin bows',
    description:
      'Luminous white magnolia blooms, layered ranunculus, and sky-blue hydrangeas accented with soft lavender and dusty blue roses, dressed in charming blue gingham.',
    meaning:
      'White magnolias signify purity and lasting affection, while pastel blue hydrangeas embody heartfelt gratitude and joyful nostalgia.',
    occasions: [
      'Best-friend birthdays & sweet celebrations',
      'Graduations & creative studio openings',
      'Cheerful weekend & just-because gifting',
    ],
    stems: [
      'White Magnolia Blooms',
      'Pastel Sky-Blue Hydrangeas',
      'White Ranunculus & Dusty Blue Roses',
      'Soft Lavender Accent Blooms',
    ],
    images: {
      front: '/images/bouquets/bluebell-gingham/front.jpg',
      side: '/images/bouquets/bluebell-gingham/side.jpg',
    },
  },
  {
    id: 'meadow-peaches',
    name: 'Meadow Peaches',
    subtitle: 'Apricot Roses & Wild Chamomile',
    price: 72,
    deluxePrice: 98,
    category: 'hand-tied',
    occasionIds: ['appreciation', 'everyday', 'romantic'],
    tags: ['Organic', 'Hand-Tied'],
    badge: 'Hand-Tied',
    palette: ['#F4B499', '#FAF3E3', '#A8C5E2', '#7B9367'],
    dimensions: '36 cm W × 44 cm H',
    wrapping: 'Unwrapped natural stems tied with sheer white satin ribbon',
    description:
      'Fresh-picked garden charm featuring peach garden roses, creamy dahlias, sunny chamomile daisies, and airy blue delphiniums gathered with exposed natural stems.',
    meaning:
      'Apricot roses convey warmth and genuine appreciation, while wild chamomile daisies symbolize resilience, comfort, and sunny energy.',
    occasions: [
      'Intimate weddings & outdoor photo shoots',
      'Get-well-soon & uplifting care packages',
      'Home dining tables & effortless vase styling',
    ],
    stems: [
      'Apricot & Peach Garden Roses',
      'Cream Dahlias & Chrysanthemums',
      'Wild Chamomile Daisies',
      'Pale Blue Delphiniums & Garden Foliage',
    ],
    images: {
      front: '/images/bouquets/meadow-peaches/front.jpg',
      side: '/images/bouquets/meadow-peaches/side.jpg',
      back: '/images/bouquets/meadow-peaches/back.jpg',
    },
  },
  {
    id: 'frost-and-eucalyptus',
    name: 'Frost & Eucalyptus',
    subtitle: 'Blue-Edged Lilies & Silver Foliage',
    price: 88,
    deluxePrice: 120,
    category: 'pastel-blues',
    occasionIds: ['celebration', 'appreciation', 'romantic'],
    tags: ['Minimalist', 'Architectural'],
    badge: 'Limited',
    palette: ['#F8FAFC', '#6F92B5', '#A9DDD6', '#4E6352'],
    dimensions: '40 cm W × 52 cm H',
    wrapping: 'Crisp white architectural matte paper with aqua-mint satin ribbon',
    description:
      'Striking reflexed white lilies delicately edged in frosted denim blue, paired with blue-tipped gerbera daisies, white spray roses, and fresh eucalyptus.',
    meaning:
      'Reflexed white lilies represent poise and clarity, balanced by aromatic eucalyptus for renewal, protection, and modern calm.',
    occasions: [
      'Design-forward corporate & executive gifting',
      'Gallery openings & architectural interiors',
      'Modern anniversaries & minimalist birthdays',
    ],
    stems: [
      'Blue-Edged Reflexed White Lilies',
      'Blue-Tipped White Gerbera Daisies',
      'Petite White Spray Roses',
      'Fresh Eucalyptus Foliage',
    ],
    images: {
      front: '/images/bouquets/frost-and-eucalyptus/front.jpg',
      side: '/images/bouquets/frost-and-eucalyptus/side.jpg',
      back: '/images/bouquets/frost-and-eucalyptus/back.jpg',
    },
  },
  {
    id: 'starry-sun',
    name: 'Starry Sun',
    subtitle: 'Golden Sunflowers & Cobalt Gladiolus',
    price: 96,
    deluxePrice: 132,
    category: 'statement',
    occasionIds: ['celebration', 'birthday'],
    tags: ['Artistic', 'Statement'],
    badge: 'Signature Piece',
    palette: ['#F2B705', '#274472', '#7BA4D9', '#1F2421'],
    dimensions: '44 cm W × 62 cm H',
    wrapping: 'Painterly midnight-blue inner paper, crisp white outer wrap & black-gold ribbons',
    description:
      'An expressive, gallery-inspired composition pairing radiant golden sunflowers with tall cobalt gladiolus, blue delphinium spires, and deep navy chrysanthemums.',
    meaning:
      'Sunflowers embody unwavering loyalty and radiant optimism, while cobalt gladiolus symbolize strength of character and bold ambition.',
    occasions: [
      'Graduations, promotions & grand openings',
      'Stage performances & milestone achievements',
      'Unforgettable statement birthday gifts',
    ],
    stems: [
      'Golden Sunflowers',
      'Tall Cobalt-Blue Gladiolus',
      'Sky-Blue Delphinium Spire',
      'Deep Navy Chrysanthemums & White Gerbera',
    ],
    images: {
      front: '/images/bouquets/starry-sun/front.jpg',
      side: '/images/bouquets/starry-sun/side.jpg',
    },
  },
  {
    id: 'water-lilies',
    name: 'Water Lilies',
    subtitle: 'Inspired by Claude Monet',
    price: 108,
    deluxePrice: 146,
    collection: 'la-collection-galerie',
    category: 'la-collection-galerie',
    occasionIds: ['romantic', 'appreciation', 'everyday'],
    tags: ['La Collection Galerie', 'Impressionist'],
    badge: 'La Collection Galerie',
    palette: ['#F3BFC9', '#99BBE4', '#9EB097', '#E6DFD5'],
    dimensions: '40 cm W × 52 cm H',
    wrapping: 'Painterly Monet Water Lilies art-print wrap, sage satin ribbon & museum tag',
    description:
      'Blush pink lotus blooms, sky-blue hydrangeas, and feathery astilbe wrapped in translucent impressionist pond-toned paper, finished with a sage ribbon and miniature museum plate.',
    meaning:
      'Inspired by Monet’s Giverny garden—pink water lilies embody serenity and quiet grace, paired with pastel hydrangeas for heartfelt reflection.',
    occasions: [
      'Art-loving anniversaries & romantic gestures',
      'Refined thank-you & housewarming gifts',
      'Tranquil everyday studio gifting',
    ],
    stems: [
      'Blush Pink Lotus & Water-Lily Blooms',
      'Pastel Sky-Blue Hydrangeas',
      'Soft Pink Astilbe Plumes',
      'Silver-Dollar Eucalyptus',
    ],
    images: {
      front: '/images/bouquets/water-lilies/front.jpg',
      side: '/images/bouquets/water-lilies/side.jpg',
    },
  },
  {
    id: 'starry-night',
    name: 'Starry Night',
    subtitle: 'Inspired by Vincent van Gogh',
    price: 112,
    deluxePrice: 152,
    collection: 'la-collection-galerie',
    category: 'la-collection-galerie',
    occasionIds: ['celebration', 'birthday'],
    tags: ['La Collection Galerie', 'Statement'],
    badge: 'La Collection Galerie',
    palette: ['#F4B41A', '#26437A', '#7FA8DA', '#D4A857'],
    dimensions: '42 cm W × 56 cm H',
    wrapping: 'Swirling Starry Night art-print wrap, navy & gold satin ribbons & museum tag',
    description:
      'Radiant golden sunflowers, cobalt delphinium spires, and crisp white chamomile wrapped in swirling midnight-blue brushstroke paper with layered navy and gold ribbons.',
    meaning:
      'Inspired by Van Gogh’s nocturnal masterpiece—golden sunflowers celebrate radiant devotion while cobalt delphiniums symbolize bold dreams and wonder.',
    occasions: [
      'Graduations, promotions & creative milestones',
      'Unforgettable statement birthday gifts',
      'Gallery openings & celebratory occasions',
    ],
    stems: [
      'Golden Sunflowers',
      'Cobalt-Blue Delphinium Spires',
      'Crisp White Chamomile Daisies',
      'Deep Blue Cornflower & Greenery',
    ],
    images: {
      front: '/images/bouquets/starry-night/front.jpg',
      side: '/images/bouquets/starry-night/side.jpg',
    },
  },
  {
    id: 'the-kiss',
    name: 'The Kiss',
    subtitle: 'Inspired by Gustav Klimt',
    price: 118,
    deluxePrice: 158,
    collection: 'la-collection-galerie',
    category: 'la-collection-galerie',
    occasionIds: ['romantic', 'birthday', 'celebration'],
    tags: ['La Collection Galerie', 'Romantic'],
    badge: 'La Collection Galerie',
    palette: ['#7E1D24', '#E5B84B', '#F4C2A1', '#EFE3C8'],
    dimensions: '40 cm W × 54 cm H',
    wrapping: 'Gilded Klimt gold-mosaic art-print wrap, burgundy & gold ribbons & museum tag',
    description:
      'Velvety crimson roses, luminous golden mimosa sprays, apricot ranunculus, and cream lisianthus enveloped in gilded mosaic paper with burgundy and gold satin ribbons.',
    meaning:
      'Inspired by Klimt’s Golden Phase—crimson roses express deep passion and devotion, illuminated by golden mimosa for warmth and radiance.',
    occasions: [
      'Milestone anniversaries & passionate romance',
      'Proposals & intimate evening celebrations',
      'Opulent luxury birthday gifting',
    ],
    stems: [
      'Deep Crimson Velvet Roses',
      'Golden Mimosa Acacia Sprays',
      'Apricot Ranunculus & Cream Lisianthus',
      'Fine Eucalyptus Foliage',
    ],
    images: {
      front: '/images/bouquets/the-kiss/front.jpg',
      side: '/images/bouquets/the-kiss/side.jpg',
    },
  },
  {
    id: 'dance-at-bougival',
    name: 'Dance at Bougival',
    subtitle: 'Inspired by Pierre-Auguste Renoir',
    price: 108,
    deluxePrice: 146,
    collection: 'la-collection-galerie',
    category: 'la-collection-galerie',
    occasionIds: ['romantic', 'birthday', 'everyday'],
    tags: ['La Collection Galerie', 'Romantic'],
    badge: 'La Collection Galerie',
    palette: ['#F2B8A2', '#F8EFE6', '#8FAED9', '#B98482'],
    dimensions: '38 cm W × 50 cm H',
    wrapping: 'Impressionist blush-ivory Renoir wrap, dusty-rose satin ribbon & museum tag',
    description:
      'Warm peach-blush garden roses, creamy lisianthus, and delicate periwinkle accents wrapped in sunlit impressionist blush paper with a flowing dusty-rose ribbon.',
    meaning:
      'Inspired by Renoir’s sunlit afternoon dance—peach garden roses evoke joyful affection, lightness, and timeless Parisian charm.',
    occasions: [
      'Romantic birthdays & afternoon celebrations',
      'Bridal showers & sweet weekend surprises',
      'Thoughtful gifts for hopeless romantics',
    ],
    stems: [
      'Peach-Blush Garden Roses',
      'Creamy White Lisianthus',
      'Periwinkle-Blue Accent Blooms',
      'Airy White Filler & Soft Greenery',
    ],
    images: {
      front: '/images/bouquets/dance-at-bougival/front.jpg',
    },
  },
  {
    id: 'girl-with-a-pearl-earring',
    name: 'Girl with a Pearl Earring',
    subtitle: 'Inspired by Johannes Vermeer',
    price: 118,
    deluxePrice: 158,
    collection: 'la-collection-galerie',
    category: 'la-collection-galerie',
    occasionIds: ['romantic', 'appreciation', 'birthday'],
    tags: ['La Collection Galerie', 'Baroque'],
    badge: 'La Collection Galerie',
    palette: ['#F6F1E6', '#214177', '#D9A63A', '#1E2D4A'],
    dimensions: '40 cm W × 54 cm H',
    wrapping: 'Deep indigo-navy textured wrap, warm ivory inner paper, champagne ribbon & Vermeer tag',
    description:
      'Luminous pearl-white peonies and champagne roses set against deep ultramarine hydrangea, cobalt delphinium, and touches of golden mimosa—wrapped in indigo-navy and ivory with a champagne satin bow.',
    meaning:
      'Inspired by Vermeer’s luminous Dutch masterpiece—pearl-white peonies reflect quiet radiance and poise, framed by ultramarine blue for timeless devotion.',
    occasions: [
      'Refined anniversaries & unforgettable romantic gifts',
      'Milestone birthdays & art-lover celebrations',
      'Distinguished appreciation & gallery gifting',
    ],
    stems: [
      'Pearl-White Peonies & Champagne Roses',
      'Deep Ultramarine Hydrangea & Delphinium',
      'Creamy White Lisianthus & Astilbe',
      'Golden Mimosa & Eucalyptus Foliage',
    ],
    images: {
      front: '/images/bouquets/girl-with-a-pearl-earring/front.png',
      side: '/images/bouquets/girl-with-a-pearl-earring/side.png',
      back: '/images/bouquets/girl-with-a-pearl-earring/back.png',
    },
  },
  {
    id: 'sunflowers-1888',
    name: 'Sunflowers (1888)',
    subtitle: 'Inspired by Vincent van Gogh',
    price: 106,
    deluxePrice: 144,
    collection: 'la-collection-galerie',
    category: 'la-collection-galerie',
    occasionIds: ['celebration', 'birthday', 'appreciation'],
    tags: ['La Collection Galerie', 'Statement'],
    badge: 'La Collection Galerie',
    palette: ['#F2A900', '#C68B3C', '#F7E7B8', '#5E6B47'],
    dimensions: '40 cm W × 52 cm H',
    wrapping: 'Sculpted warm ochre-gold matte paper, golden satin ribbon & Van Gogh art card',
    description:
      'A sunlit monochrome study in yellow and ochre—radiant sunflowers, golden yarrow, amber chrysanthemums, and butter-cream roses gathered in warm ochre matte paper with a golden satin bow.',
    meaning:
      'Inspired by Van Gogh’s Arles series—a pure celebration of gratitude, warmth, and steadfast friendship rendered entirely in sunlit golds.',
    occasions: [
      'Graduations, promotions & joyful milestones',
      'Brightening birthdays & heartfelt thank-you gifts',
      'Grand openings & uplifting everyday gestures',
    ],
    stems: [
      'Golden Sunflowers',
      'Ochre Yarrow & Amber Chrysanthemum',
      'Butter-Cream Garden Roses',
      'Yellow Accent Sprays & Eucalyptus',
    ],
    images: {
      front: '/images/bouquets/sunflowers-1888/front.png',
      side: '/images/bouquets/sunflowers-1888/side.png',
      back: '/images/bouquets/sunflowers-1888/back.png',
    },
  },
  {
    id: 'great-wave-off-kanagawa',
    name: 'The Great Wave off Kanagawa',
    subtitle: 'Inspired by Katsushika Hokusai',
    price: 124,
    deluxePrice: 168,
    collection: 'la-collection-galerie',
    category: 'la-collection-galerie',
    occasionIds: ['celebration', 'appreciation', 'romantic'],
    tags: ['La Collection Galerie', 'Sculptural'],
    badge: 'La Collection Galerie',
    palette: ['#F5F3EE', '#234C63', '#87A8B8', '#B8C9C3'],
    dimensions: '44 cm W × 58 cm H',
    wrapping: 'Translucent seafoam-mist & ivory layered paper, frayed silk ribbon & Hokusai tag',
    description:
      'A sculptural arching branch of white spiraea crests like sea foam above a lush white peony, ruffled sweet peas, Prussian-blue anemones, sea holly, and slate hydrangea in seafoam-mist paper.',
    meaning:
      'Inspired by Hokusai’s iconic woodblock print—flowing white blossoms and deep Prussian blues symbolize resilience, harmony, and serene strength.',
    occasions: [
      'Architectural statement & collector gifting',
      'Executive celebrations & studio openings',
      'Memorable anniversaries & modern milestones',
    ],
    stems: [
      'Arched White Spiraea Blossom Branch',
      'White Peony, Ranunculus & Sweet Peas',
      'Prussian-Blue Anemones & Indigo Delphinium',
      'Slate-Blue Hydrangea & Sea Holly Eryngium',
    ],
    images: {
      front: '/images/bouquets/great-wave-off-kanagawa/front.png',
      side: '/images/bouquets/great-wave-off-kanagawa/side.png',
      back: '/images/bouquets/great-wave-off-kanagawa/back.png',
    },
  },
  {
    id: 'nocturne-at-the-piano',
    name: 'Nocturne at the Piano',
    subtitle: 'Chiaroscuro Salon Edition',
    price: 116,
    deluxePrice: 156,
    collection: 'la-collection-galerie',
    category: 'la-collection-galerie',
    occasionIds: ['romantic', 'birthday', 'appreciation'],
    tags: ['La Collection Galerie', 'Chiaroscuro'],
    badge: 'La Collection Galerie',
    palette: ['#F7F2E8', '#522230', '#5E5651', '#E2C9AE'],
    dimensions: '40 cm W × 54 cm H',
    wrapping: 'Smoked charcoal-taupe brushstroke wrap, sheer ivory tissue, champagne ribbon & salon tag',
    description:
      'Luminous ivory peonies, blush-champagne roses, and ruffled white lisianthus emerging from deep burgundy-plum hydrangea and smoked charcoal-taupe chiaroscuro paper tied with champagne satin.',
    meaning:
      'Inspired by candlelit evening recitals—glowing ivory peonies and deep plum hydrangea evoke quiet intimacy, timeless poise, and poetic warmth.',
    occasions: [
      'Candlelit anniversaries & evening romance',
      'Concert recitals, galas & cultured gifting',
      'Sophisticated milestone birthdays',
    ],
    stems: [
      'Luminous Ivory Peonies & White Lisianthus',
      'Blush-Champagne Garden Roses',
      'Deep Burgundy-Plum Hydrangea',
      'Blush Astilbe, Baby’s Breath & Eucalyptus',
    ],
    images: {
      front: '/images/bouquets/nocturne-at-the-piano/front.jpg',
    },
  },
];
