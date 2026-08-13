import { Product } from '../types';

export const INITIAL_PRODUCTS: Product[] = [
  {
    id: 'prod-1',
    name: 'SoundSphere Wireless Studio Headphones',
    slug: 'soundsphere-wireless-headphones',
    price: 249.00,
    originalPrice: 299.00,
    rating: 4.9,
    reviewCount: 128,
    category: 'electronics',
    description: 'Immerse yourself in high-resolution acoustics with active noise cancellation, 40-hour battery life, and ultra-soft memory foam ear cushions crafted for all-day luxury.',
    features: [
      'Custom 40mm beryllium drivers',
      'Hybrid Active Noise Cancellation (3 modes)',
      '40-hour continuous playback with fast charging',
      'Multi-device Bluetooth 5.3 connection',
      'Ergonomic memory foam leatherette ear pads'
    ],
    stock: 24,
    image: 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?auto=format&fit=crop&w=800&q=80',
    gallery: [
      'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?auto=format&fit=crop&w=800&q=80',
      'https://images.unsplash.com/photo-1484704849700-f032a568e944?auto=format&fit=crop&w=800&q=80',
      'https://images.unsplash.com/photo-1546435770-a3e426bf472b?auto=format&fit=crop&w=800&q=80'
    ],
    colors: ['Space Grey', 'Matte Black', 'Sandstone White'],
    isNew: true,
    isFeatured: true,
    tags: ['wireless', 'audio', 'noise-cancelling', 'bestseller']
  },
  {
    id: 'prod-2',
    name: 'AuraWatch Titanium Smartwatch',
    slug: 'aurawatch-titanium-smartwatch',
    price: 189.00,
    originalPrice: 220.00,
    rating: 4.8,
    reviewCount: 94,
    category: 'electronics',
    description: 'Precision-engineered titanium casing paired with an edge-to-edge AMOLED display. Tracks heart rate, sleep metrics, GPS activities, and seamless smartphone notifications.',
    features: [
      'Grade 2 Titanium alloy body with sapphire glass',
      '1.4-inch Always-On AMOLED Touch Screen',
      '50m Water Resistance (5 ATM)',
      'Up to 7 days battery life on a single charge',
      'Advanced biometric heart rate & SpO2 monitor'
    ],
    stock: 18,
    image: 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&w=800&q=80',
    gallery: [
      'https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&w=800&q=80',
      'https://images.unsplash.com/photo-1508685096489-7aacd43bd3b1?auto=format&fit=crop&w=800&q=80'
    ],
    colors: ['Titanium Grey', 'Obsidian Black'],
    isFeatured: true,
    tags: ['smartwatch', 'fitness', 'titanium', 'tech']
  },
  {
    id: 'prod-3',
    name: 'Artisan Cognac Leather Tote Bag',
    slug: 'artisan-cognac-leather-tote',
    price: 280.00,
    rating: 4.9,
    reviewCount: 67,
    category: 'accessories',
    description: 'Handcrafted from full-grain Italian leather that ages gracefully over time. Features a padded laptop compartment (up to 15-inch), brass hardware, and interior organizational pockets.',
    features: [
      '100% Full-grain vegetable-tanned Italian leather',
      'Padded sleeve fits laptops up to 15.6"',
      'Reinforced magnetic closure and YKK brass zipper',
      'Water-resistant interior cotton canvas lining'
    ],
    stock: 12,
    image: 'https://images.unsplash.com/photo-1548036328-c9fa89d128fa?auto=format&fit=crop&w=800&q=80',
    gallery: [
      'https://images.unsplash.com/photo-1548036328-c9fa89d128fa?auto=format&fit=crop&w=800&q=80',
      'https://images.unsplash.com/photo-1590874103328-eac38a683ce7?auto=format&fit=crop&w=800&q=80'
    ],
    colors: ['Cognac Brown', 'Dark Espresso', 'Midnight Black'],
    isFeatured: true,
    tags: ['leather', 'tote', 'handcrafted', 'luxury']
  },
  {
    id: 'prod-4',
    name: 'Organic Cotton Heavyweight Oversized Hoodie',
    slug: 'organic-cotton-oversized-hoodie',
    price: 75.00,
    originalPrice: 90.00,
    rating: 4.7,
    reviewCount: 210,
    category: 'apparel',
    description: 'Crafted from 450 GSM 100% organic French terry cotton. Exceptionally cozy relaxed drop-shoulder fit, double-lined hood, and pre-shrunk premium finish.',
    features: [
      '100% GOTS Certified Organic Cotton (450 GSM)',
      'Pre-shrunk fabric with vintage garment dye',
      'Ribbed cuffs and waistband',
      'Double-stitched stress points for durability'
    ],
    stock: 45,
    image: 'https://images.unsplash.com/photo-1556905055-8f358a7a47b2?auto=format&fit=crop&w=800&q=80',
    gallery: [
      'https://images.unsplash.com/photo-1556905055-8f358a7a47b2?auto=format&fit=crop&w=800&q=80'
    ],
    colors: ['Sage Green', 'Oatmeal Beige', 'Washed Black'],
    sizes: ['S', 'M', 'L', 'XL'],
    isNew: true,
    tags: ['cotton', 'hoodie', 'organic', 'streetwear']
  },
  {
    id: 'prod-5',
    name: 'Apex Ultra Comfort Performance Knit Runners',
    slug: 'apex-ultra-comfort-runners',
    price: 135.00,
    rating: 4.8,
    reviewCount: 88,
    category: 'footwear',
    description: 'Engineered breathable flyknit upper paired with responsive supercritical foam midsole for maximum energy return and featherlight comfort.',
    features: [
      'Seamless breathable weave upper',
      'Nitrogen-infused foam cushioning midsole',
      'Durable anti-slip rubber tread outsole',
      'Ultra-lightweight (8.2 oz per shoe)'
    ],
    stock: 30,
    image: 'https://images.unsplash.com/photo-1542291026-7eec264c27ff?auto=format&fit=crop&w=800&q=80',
    gallery: [
      'https://images.unsplash.com/photo-1542291026-7eec264c27ff?auto=format&fit=crop&w=800&q=80',
      'https://images.unsplash.com/photo-1608231387042-66d1773070a5?auto=format&fit=crop&w=800&q=80'
    ],
    colors: ['Crimson Red', 'All White', 'Stealth Grey'],
    sizes: ['US 8', 'US 9', 'US 10', 'US 11', 'US 12'],
    tags: ['footwear', 'sneakers', 'running', 'comfort']
  },
  {
    id: 'prod-6',
    name: 'Matte Ceramic Japanese Pour-Over Coffee Set',
    slug: 'matte-ceramic-pour-over-coffee-set',
    price: 52.00,
    rating: 4.9,
    reviewCount: 52,
    category: 'home',
    description: 'Elegantly sculpted stoneware ceramic dripper and glass carafe with bamboo handle accent. Designed for slow, smooth manual coffee extraction.',
    features: [
      'Artisanal stoneware drip cone with internal heat ribs',
      'Heat-resistant borosilicate glass carafe (600ml / 20oz)',
      'Natural sustainable bamboo collar collar grip',
      'Includes 50 unbleached paper filters'
    ],
    stock: 15,
    image: 'https://images.unsplash.com/photo-1514432324607-a09d9b4aefdd?auto=format&fit=crop&w=800&q=80',
    gallery: [
      'https://images.unsplash.com/photo-1514432324607-a09d9b4aefdd?auto=format&fit=crop&w=800&q=80'
    ],
    colors: ['Charcoal Black', 'Warm Cream'],
    tags: ['coffee', 'ceramic', 'home', 'kitchen']
  },
  {
    id: 'prod-7',
    name: 'Tailored Minimal Italian Wool Blazer',
    slug: 'tailored-minimal-wool-blazer',
    price: 210.00,
    originalPrice: 260.00,
    rating: 4.8,
    reviewCount: 41,
    category: 'apparel',
    description: 'Clean unstructured blazer cut from breathable 100% fine Italian merino wool. Perfect balance of casual elegance and crisp sophistication.',
    features: [
      '100% Virgin Italian Wool fabric',
      'Unstructured shoulders for modern drape',
      'Horn button closures and interior passport pocket',
      'Breathable viscose sleeve lining'
    ],
    stock: 10,
    image: 'https://images.unsplash.com/photo-1591047139829-d91aecb6caea?auto=format&fit=crop&w=800&q=80',
    gallery: [
      'https://images.unsplash.com/photo-1591047139829-d91aecb6caea?auto=format&fit=crop&w=800&q=80'
    ],
    colors: ['Slate Grey', 'Navy Blue'],
    sizes: ['38R', '40R', '42R', '44R'],
    tags: ['blazer', 'wool', 'tailored', 'menswear']
  },
  {
    id: 'prod-8',
    name: 'Heritage Leather Hand-Finished Chelsea Boots',
    slug: 'heritage-leather-chelsea-boots',
    price: 195.00,
    rating: 4.9,
    reviewCount: 76,
    category: 'footwear',
    description: 'Timeless silhouette crafted from full-grain calfskin leather with elastic side gores and durable Goodyear welted leather sole with rubber grip.',
    features: [
      'Hand-burnished calfskin leather upper',
      'Goodyear welt construction for easy resoling',
      'Elasticized side gussets for easy slip-on',
      'Cushioned leather footbed with arch support'
    ],
    stock: 14,
    image: 'https://images.unsplash.com/photo-1638247025967-b4e38f787b76?auto=format&fit=crop&w=800&q=80',
    gallery: [
      'https://images.unsplash.com/photo-1638247025967-b4e38f787b76?auto=format&fit=crop&w=800&q=80'
    ],
    colors: ['Espresso Brown', 'Obsidian Black'],
    sizes: ['US 8', 'US 9', 'US 10', 'US 11'],
    tags: ['boots', 'leather', 'heritage', 'footwear']
  }
];

export const INITIAL_REVIEWS = [
  {
    id: 'rev-1',
    productId: 'prod-1',
    userName: 'Alexander Wright',
    userAvatar: 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=100&q=80',
    rating: 5,
    comment: 'The noise cancellation is astonishing! Battery lasts for days of heavy remote work. Super soft cushions.',
    createdAt: '2026-07-20',
    verifiedPurchase: true
  },
  {
    id: 'rev-2',
    productId: 'prod-1',
    userName: 'Elena Rostova',
    userAvatar: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&w=100&q=80',
    rating: 5,
    comment: 'Stunning audio quality and sleek minimalist look. Extremely satisfied!',
    createdAt: '2026-07-15',
    verifiedPurchase: true
  },
  {
    id: 'rev-3',
    productId: 'prod-3',
    userName: 'Marcus Sterling',
    userAvatar: 'https://images.unsplash.com/photo-1570295999919-56ceb5ecca61?auto=format&fit=crop&w=100&q=80',
    rating: 5,
    comment: 'The leather smell and craftsmanship are top notch. Easily holds my 15-inch MacBook and daily gear.',
    createdAt: '2026-07-18',
    verifiedPurchase: true
  }
];
