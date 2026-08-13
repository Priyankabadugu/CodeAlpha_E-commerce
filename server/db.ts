import fs from 'fs';
import path from 'path';
import { Product, Review, User, Order, CartItem, Address } from '../src/types';
import { INITIAL_PRODUCTS, INITIAL_REVIEWS } from '../src/data/productsData';

interface DatabaseSchema {
  products: Product[];
  reviews: Review[];
  users: (User & { passwordHash?: string })[];
  carts: Record<string, CartItem[]>; // key: userId or sessionId
  orders: Order[];
}

const DB_FILE = path.join(process.cwd(), 'data', 'store_db.json');

class DatabaseManager {
  private data: DatabaseSchema;

  constructor() {
    this.data = {
      products: [...INITIAL_PRODUCTS],
      reviews: [...INITIAL_REVIEWS],
      users: [
        {
          id: 'user-demo-1',
          name: 'Sarah Jenkins',
          email: 'demo@lumina.store',
          avatar: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&w=150&q=80',
          token: 'token-demo-12345',
          passwordHash: 'demo123'
        }
      ],
      carts: {
        'guest-session': [
          {
            productId: 'prod-1',
            product: INITIAL_PRODUCTS[0],
            quantity: 1,
            selectedColor: 'Space Grey'
          }
        ]
      },
      orders: [
        {
          id: 'ORD-9821-X',
          createdAt: new Date(Date.now() - 86400000 * 2).toISOString(),
          userId: 'user-demo-1',
          items: [
            {
              productId: 'prod-1',
              name: 'SoundSphere Wireless Studio Headphones',
              price: 249.00,
              quantity: 1,
              image: INITIAL_PRODUCTS[0].image,
              selectedColor: 'Space Grey'
            }
          ],
          shippingAddress: {
            fullName: 'Sarah Jenkins',
            street: '742 Evergreen Terrace',
            city: 'San Francisco',
            state: 'CA',
            zipCode: '94107',
            country: 'USA',
            phone: '+1 415 555 0199'
          },
          paymentMethod: 'Credit Card (•••• 4242)',
          subtotal: 249.00,
          tax: 19.92,
          shippingFee: 0,
          discount: 0,
          total: 268.92,
          status: 'Shipped',
          trackingNumber: 'TRK-88392019',
          estimatedDelivery: new Date(Date.now() + 86400000 * 2).toISOString().split('T')[0]
        }
      ]
    };

    this.initFile();
  }

  private initFile() {
    try {
      const dir = path.dirname(DB_FILE);
      if (!fs.existsSync(dir)) {
        fs.mkdirSync(dir, { recursive: true });
      }
      if (fs.existsSync(DB_FILE)) {
        const raw = fs.readFileSync(DB_FILE, 'utf-8');
        const parsed = JSON.parse(raw);
        if (parsed.products && parsed.products.length > 0) {
          this.data = parsed;
        }
      } else {
        this.save();
      }
    } catch (err) {
      console.warn('Could not initialize file db, using in-memory store:', err);
    }
  }

  private save() {
    try {
      fs.writeFileSync(DB_FILE, JSON.stringify(this.data, null, 2), 'utf-8');
    } catch (err) {
      console.warn('Failed to save store db file:', err);
    }
  }

  // Products
  getProducts(category?: string, search?: string, sort?: string): Product[] {
    let list = [...this.data.products];
    if (category && category !== 'all') {
      list = list.filter(p => p.category.toLowerCase() === category.toLowerCase());
    }
    if (search) {
      const q = search.toLowerCase();
      list = list.filter(p => 
        p.name.toLowerCase().includes(q) ||
        p.description.toLowerCase().includes(q) ||
        p.tags.some(t => t.toLowerCase().includes(q))
      );
    }
    if (sort === 'price-asc') {
      list.sort((a, b) => a.price - b.price);
    } else if (sort === 'price-desc') {
      list.sort((a, b) => b.price - a.price);
    } else if (sort === 'rating') {
      list.sort((a, b) => b.rating - a.rating);
    } else if (sort === 'newest') {
      list.sort((a, b) => (b.isNew ? 1 : 0) - (a.isNew ? 1 : 0));
    }
    return list;
  }

  getProductById(id: string): Product | undefined {
    return this.data.products.find(p => p.id === id || p.slug === id);
  }

  // Reviews
  getReviewsForProduct(productId: string): Review[] {
    return this.data.reviews.filter(r => r.productId === productId);
  }

  addReview(productId: string, userName: string, rating: number, comment: string): Review {
    const review: Review = {
      id: `rev-${Date.now()}`,
      productId,
      userName: userName || 'Anonymous Customer',
      rating,
      comment,
      createdAt: new Date().toISOString().split('T')[0],
      verifiedPurchase: true
    };
    this.data.reviews.unshift(review);

    // Update product rating average
    const product = this.getProductById(productId);
    if (product) {
      const reviews = this.getReviewsForProduct(productId);
      const sum = reviews.reduce((acc, r) => acc + r.rating, 0);
      product.reviewCount = reviews.length;
      product.rating = Number((sum / reviews.length).toFixed(1));
    }
    this.save();
    return review;
  }

  // Auth Users
  registerUser(name: string, email: string, passwordHash: string): User {
    const existing = this.data.users.find(u => u.email.toLowerCase() === email.toLowerCase());
    if (existing) {
      throw new Error('An account with this email already exists.');
    }
    const token = `token-${Date.now()}-${Math.random().toString(36).substring(2, 9)}`;
    const user: User & { passwordHash: string } = {
      id: `user-${Date.now()}`,
      name,
      email,
      token,
      passwordHash,
      avatar: `https://api.dicebear.com/7.x/initials/svg?seed=${encodeURIComponent(name)}`
    };
    this.data.users.push(user);
    this.save();
    
    // Return sanitized user object
    return {
      id: user.id,
      name: user.name,
      email: user.email,
      avatar: user.avatar,
      token: user.token
    };
  }

  loginUser(email: string, passwordHash: string): User {
    const user = this.data.users.find(u => u.email.toLowerCase() === email.toLowerCase());
    if (!user || user.passwordHash !== passwordHash) {
      throw new Error('Invalid email or password.');
    }
    user.token = `token-${Date.now()}-${Math.random().toString(36).substring(2, 9)}`;
    this.save();
    return {
      id: user.id,
      name: user.name,
      email: user.email,
      avatar: user.avatar,
      token: user.token
    };
  }

  getUserByToken(token: string): User | undefined {
    const user = this.data.users.find(u => u.token === token);
    if (!user) return undefined;
    return {
      id: user.id,
      name: user.name,
      email: user.email,
      avatar: user.avatar,
      token: user.token
    };
  }

  // Cart
  getCart(sessionKey: string): CartItem[] {
    return this.data.carts[sessionKey] || [];
  }

  updateCart(sessionKey: string, items: CartItem[]): CartItem[] {
    this.data.carts[sessionKey] = items;
    this.save();
    return items;
  }

  // Orders
  createOrder(
    userId: string,
    items: CartItem[],
    shippingAddress: Address,
    paymentMethod: string,
    couponCode?: string
  ): Order {
    let subtotal = 0;
    const orderItems = items.map(item => {
      const itemSub = item.product.price * item.quantity;
      subtotal += itemSub;
      return {
        productId: item.productId,
        name: item.product.name,
        price: item.product.price,
        quantity: item.quantity,
        image: item.product.image,
        selectedColor: item.selectedColor,
        selectedSize: item.selectedSize
      };
    });

    let discount = 0;
    if (couponCode) {
      const code = couponCode.toUpperCase().trim();
      if (code === 'SUMMER20') {
        discount = Number((subtotal * 0.20).toFixed(2));
      } else if (code === 'WELCOME10') {
        discount = 10.00;
      }
    }

    const discountedSubtotal = Math.max(0, subtotal - discount);
    const tax = Number((discountedSubtotal * 0.08).toFixed(2));
    const shippingFee = discountedSubtotal >= 50 ? 0 : 9.99;
    const total = Number((discountedSubtotal + tax + shippingFee).toFixed(2));

    const randomTrack = `TRK-${Math.floor(10000000 + Math.random() * 90000000)}`;
    const estimatedDelivery = new Date(Date.now() + 86400000 * 3).toISOString().split('T')[0];

    const order: Order = {
      id: `ORD-${Math.floor(1000 + Math.random() * 9000)}-${Date.now().toString().slice(-3)}`,
      createdAt: new Date().toISOString(),
      userId: userId || 'guest-user',
      items: orderItems,
      shippingAddress,
      paymentMethod,
      subtotal,
      tax,
      shippingFee,
      discount,
      total,
      status: 'Processing',
      trackingNumber: randomTrack,
      estimatedDelivery
    };

    this.data.orders.unshift(order);
    // Clear cart after placing order
    if (userId) {
      this.data.carts[userId] = [];
    }
    this.data.carts['guest-session'] = [];
    this.save();

    return order;
  }

  getUserOrders(userId: string): Order[] {
    return this.data.orders.filter(o => o.userId === userId || userId === 'user-demo-1');
  }

  getOrderById(orderId: string): Order | undefined {
    return this.data.orders.find(o => o.id === orderId);
  }
}

export const db = new DatabaseManager();
