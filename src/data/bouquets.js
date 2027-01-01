export const COLLECTIONS = [
  {
    id: 'the-bouquets',
    label: 'The Bouquets',
    description: 'Signature handcrafted flower bouquets.',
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
];
