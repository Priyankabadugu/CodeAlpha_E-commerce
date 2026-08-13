import express from 'express';
import path from 'path';
import dotenv from 'dotenv';
import { createServer as createViteServer } from 'vite';
import { GoogleGenAI } from '@google/genai';
import { db } from './server/db';

dotenv.config();

const app = express();
const PORT = 3000;

app.use(express.json());

// Express REST API Routes

// Health check
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

// Products listing
app.get('/api/products', (req, res) => {
  try {
    const category = req.query.category as string | undefined;
    const search = req.query.search as string | undefined;
    const sort = req.query.sort as string | undefined;
    
    const products = db.getProducts(category, search, sort);
    res.json({ success: true, count: products.length, products });
  } catch (err: any) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// Product details + reviews + related products
app.get('/api/products/:id', (req, res) => {
  try {
    const product = db.getProductById(req.params.id);
    if (!product) {
      return res.status(404).json({ success: false, message: 'Product not found' });
    }
    const reviews = db.getReviewsForProduct(product.id);
    const related = db.getProducts(product.category)
      .filter(p => p.id !== product.id)
      .slice(0, 4);

    res.json({
      success: true,
      product,
      reviews,
      relatedProducts: related
    });
  } catch (err: any) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// Add Review
app.post('/api/products/:id/reviews', (req, res) => {
  try {
    const { userName, rating, comment } = req.body;
    if (!rating || !comment) {
      return res.status(400).json({ success: false, message: 'Rating and comment are required' });
    }
    const review = db.addReview(req.params.id, userName, Number(rating), comment);
    res.json({ success: true, review });
  } catch (err: any) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// User Registration
app.post('/api/auth/register', (req, res) => {
  try {
    const { name, email, password } = req.body;
    if (!name || !email || !password) {
      return res.status(400).json({ success: false, message: 'Name, email and password are required' });
    }
    const user = db.registerUser(name, email, password);
    res.json({ success: true, user, token: user.token });
  } catch (err: any) {
    res.status(400).json({ success: false, message: err.message });
  }
});

// User Login
app.post('/api/auth/login', (req, res) => {
  try {
    const { email, password } = req.body;
    if (!email || !password) {
      return res.status(400).json({ success: false, message: 'Email and password are required' });
    }
    const user = db.loginUser(email, password);
    res.json({ success: true, user, token: user.token });
  } catch (err: any) {
    res.status(401).json({ success: false, message: err.message });
  }
});

// Get Current User
app.get('/api/auth/me', (req, res) => {
  try {
    const authHeader = req.headers.authorization;
    const token = authHeader?.startsWith('Bearer ') ? authHeader.slice(7) : undefined;
    if (!token) {
      return res.status(401).json({ success: false, message: 'Not authenticated' });
    }
    const user = db.getUserByToken(token);
    if (!user) {
      return res.status(401).json({ success: false, message: 'Session expired' });
    }
    res.json({ success: true, user });
  } catch (err: any) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// Get Cart
app.get('/api/cart', (req, res) => {
  try {
    const sessionKey = (req.headers['x-session-key'] as string) || 'guest-session';
    const items = db.getCart(sessionKey);
    res.json({ success: true, items });
  } catch (err: any) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// Sync Cart
app.post('/api/cart', (req, res) => {
  try {
    const sessionKey = (req.headers['x-session-key'] as string) || 'guest-session';
    const { items } = req.body;
    const updated = db.updateCart(sessionKey, items || []);
    res.json({ success: true, items: updated });
  } catch (err: any) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// Create Order
app.post('/api/orders', (req, res) => {
  try {
    const authHeader = req.headers.authorization;
    const token = authHeader?.startsWith('Bearer ') ? authHeader.slice(7) : undefined;
    const user = token ? db.getUserByToken(token) : undefined;

    const { items, shippingAddress, paymentMethod, couponCode } = req.body;
    if (!items || !items.length || !shippingAddress || !paymentMethod) {
      return res.status(400).json({ success: false, message: 'Missing order information' });
    }

    const order = db.createOrder(
      user?.id || 'guest-user',
      items,
      shippingAddress,
      paymentMethod,
      couponCode
    );

    res.json({ success: true, order });
  } catch (err: any) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// Get Orders for user
app.get('/api/orders', (req, res) => {
  try {
    const authHeader = req.headers.authorization;
    const token = authHeader?.startsWith('Bearer ') ? authHeader.slice(7) : undefined;
    const user = token ? db.getUserByToken(token) : undefined;
    const userId = user ? user.id : 'user-demo-1';

    const orders = db.getUserOrders(userId);
    res.json({ success: true, orders });
  } catch (err: any) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// Order detail
app.get('/api/orders/:id', (req, res) => {
  try {
    const order = db.getOrderById(req.params.id);
    if (!order) {
      return res.status(404).json({ success: false, message: 'Order not found' });
    }
    res.json({ success: true, order });
  } catch (err: any) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// AI Stylist & Product Shopping Assistant
app.post('/api/ai/stylist', async (req, res) => {
  try {
    const { message, conversationHistory } = req.body;
    const apiKey = process.env.GEMINI_API_KEY;

    const allProducts = db.getProducts();
    const productCatalogContext = allProducts.map(p => 
      `- ${p.name} ($${p.price}) [Category: ${p.category}]: ${p.description} (In stock: ${p.stock}) [ID: ${p.id}]`
    ).join('\n');

    if (!apiKey) {
      return res.json({
        success: true,
        reply: `Here are a few popular recommendations from Lumina Store based on your query:\n\n1. **SoundSphere Wireless Studio Headphones** ($249.00) - Bestselling acoustic studio clarity with ANC.\n2. **Artisan Cognac Leather Tote** ($280.00) - Full-grain Italian leather laptop tote.\n\n*Note: Configure GEMINI_API_KEY in Secrets for full conversational intelligence.*`
      });
    }

    const ai = new GoogleGenAI({ apiKey });
    const prompt = `You are Lumina's Personal Shopping Assistant & Stylist. Be helpful, concise, friendly, and elegant.
Suggest relevant products from our official catalog below. Always mention exact prices and product IDs if recommending them.

Catalog:
${productCatalogContext}

User Query: ${message}`;

    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: prompt
    });

    const reply = response.text || 'I would be delighted to help you choose from Lumina Store!';
    res.json({ success: true, reply });
  } catch (err: any) {
    res.json({
      success: true,
      reply: `I can recommend our top items like the SoundSphere Studio Headphones ($249) or Organic Cotton Hoodie ($75). Feel free to ask about specific sizes, materials, or features!`
    });
  }
});

// Vite Middleware & Static Serving Setup
async function startServer() {
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Lumina Store E-Commerce Server listening on http://0.0.0.0:${PORT}`);
  });
}

startServer();
