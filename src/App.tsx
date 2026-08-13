import React, { useState, useEffect } from 'react';
import { SlidersHorizontal, Sparkles, Filter, RefreshCw, ShoppingBag, ArrowUpRight } from 'lucide-react';
import { Product, CartItem, User, Order } from './types';
import { Header } from './components/Header';
import { HeroBanner } from './components/HeroBanner';
import { ProductCard } from './components/ProductCard';
import { ProductDetailsModal } from './components/ProductDetailsModal';
import { CartDrawer } from './components/CartDrawer';
import { CheckoutModal } from './components/CheckoutModal';
import { AuthModal } from './components/AuthModal';
import { UserAccountModal } from './components/UserAccountModal';
import { AiStylistDrawer } from './components/AiStylistDrawer';
import { NotificationToast, ToastMessage } from './components/NotificationToast';

export default function App() {
  // Catalog State
  const [products, setProducts] = useState<Product[]>([]);
  const [loadingProducts, setLoadingProducts] = useState(true);
  const [activeCategory, setActiveCategory] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [sortBy, setSortBy] = useState<string>('featured');
  const [priceRange, setPriceRange] = useState<number>(300);

  // Selected Product Details Modal
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);

  // Cart State
  const [cartItems, setCartItems] = useState<CartItem[]>([]);
  const [cartDrawerOpen, setCartDrawerOpen] = useState(false);

  // Wishlist State
  const [wishlistIds, setWishlistIds] = useState<string[]>(() => {
    try {
      const saved = localStorage.getItem('lumina_wishlist');
      return saved ? JSON.parse(saved) : ['prod-1', 'prod-3'];
    } catch {
      return ['prod-1', 'prod-3'];
    }
  });

  // Auth User State
  const [user, setUser] = useState<User | null>(() => {
    try {
      const saved = localStorage.getItem('lumina_user');
      return saved ? JSON.parse(saved) : null;
    } catch {
      return null;
    }
  });

  // Modals & Drawers
  const [checkoutOpen, setCheckoutOpen] = useState(false);
  const [appliedCoupon, setAppliedCoupon] = useState<string | undefined>(undefined);
  const [authModalOpen, setAuthModalOpen] = useState(false);
  const [accountModalOpen, setAccountModalOpen] = useState(false);
  const [aiStylistOpen, setAiStylistOpen] = useState(false);

  // Notifications
  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  const addToast = (type: 'cart' | 'wishlist' | 'info', title: string, message: string) => {
    const id = `toast-${Date.now()}`;
    setToasts(prev => [...prev, { id, type, title, message }]);
    setTimeout(() => {
      setToasts(prev => prev.filter(t => t.id !== id));
    }, 3500);
  };

  // Fetch Products from Express Backend REST API
  useEffect(() => {
    setLoadingProducts(true);
    const queryParams = new URLSearchParams();
    if (activeCategory && activeCategory !== 'all') queryParams.append('category', activeCategory);
    if (searchQuery) queryParams.append('search', searchQuery);
    if (sortBy) queryParams.append('sort', sortBy);

    fetch(`/api/products?${queryParams.toString()}`)
      .then(res => res.json())
      .then(data => {
        if (data.success && data.products) {
          setProducts(data.products);
        }
      })
      .catch(err => console.error('Error fetching products:', err))
      .finally(() => setLoadingProducts(false));
  }, [activeCategory, searchQuery, sortBy]);

  // Sync Cart with Express Backend
  useEffect(() => {
    const sessionKey = user?.token || 'guest-session';
    fetch('/api/cart', {
      headers: { 'x-session-key': sessionKey }
    })
      .then(res => res.json())
      .then(data => {
        if (data.success && data.items) {
          setCartItems(data.items);
        }
      })
      .catch(err => console.error('Error fetching cart:', err));
  }, [user]);

  const syncCartToBackend = (newItems: CartItem[]) => {
    setCartItems(newItems);
    const sessionKey = user?.token || 'guest-session';
    fetch('/api/cart', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-session-key': sessionKey
      },
      body: JSON.stringify({ items: newItems })
    }).catch(err => console.error('Failed to sync cart:', err));
  };

  // Save Wishlist in localStorage
  useEffect(() => {
    localStorage.setItem('lumina_wishlist', JSON.stringify(wishlistIds));
  }, [wishlistIds]);

  // Save User in localStorage
  useEffect(() => {
    if (user) {
      localStorage.setItem('lumina_user', JSON.stringify(user));
    } else {
      localStorage.removeItem('lumina_user');
    }
  }, [user]);

  // Cart Operations
  const handleAddToCart = (product: Product, quantity = 1, color?: string, size?: string) => {
    const existingIndex = cartItems.findIndex(
      item => item.productId === product.id && item.selectedColor === color && item.selectedSize === size
    );

    let updated: CartItem[];
    if (existingIndex > -1) {
      updated = [...cartItems];
      updated[existingIndex].quantity += quantity;
    } else {
      updated = [...cartItems, { productId: product.id, product, quantity, selectedColor: color, selectedSize: size }];
    }

    syncCartToBackend(updated);
    addToast('cart', 'Added to Shopping Cart', `${quantity}x ${product.name}`);
  };

  const handleUpdateQuantity = (productId: string, newQty: number) => {
    if (newQty <= 0) {
      handleRemoveCartItem(productId);
      return;
    }
    const updated = cartItems.map(item =>
      item.productId === productId ? { ...item, quantity: newQty } : item
    );
    syncCartToBackend(updated);
  };

  const handleRemoveCartItem = (productId: string) => {
    const updated = cartItems.filter(item => item.productId !== productId);
    syncCartToBackend(updated);
  };

  const handleClearCart = () => {
    syncCartToBackend([]);
  };

  // Wishlist Toggle
  const handleToggleWishlist = (product: Product) => {
    if (wishlistIds.includes(product.id)) {
      setWishlistIds(wishlistIds.filter(id => id !== product.id));
      addToast('wishlist', 'Removed from Wishlist', product.name);
    } else {
      setWishlistIds([...wishlistIds, product.id]);
      addToast('wishlist', 'Saved to Wishlist', product.name);
    }
  };

  // Filtered Products by Price Slider
  const filteredProducts = products.filter(p => p.price <= priceRange);

  return (
    <div className="min-h-screen bg-zinc-50 text-zinc-900 font-sans flex flex-col selection:bg-zinc-900 selection:text-white">
      {/* Header */}
      <Header
        activeCategory={activeCategory}
        onSelectCategory={(cat) => setActiveCategory(cat)}
        searchQuery={searchQuery}
        onSearchChange={(q) => setSearchQuery(q)}
        cartCount={cartItems.reduce((acc, item) => acc + item.quantity, 0)}
        wishlistCount={wishlistIds.length}
        onOpenCart={() => setCartDrawerOpen(true)}
        onOpenAuth={() => setAuthModalOpen(true)}
        onOpenAccount={() => setAccountModalOpen(true)}
        onOpenAiStylist={() => setAiStylistOpen(true)}
        user={user}
      />

      {/* Main Content Area */}
      <main className="flex-1 pb-16">
        {/* Hero Showcase Banner */}
        <HeroBanner
          onShopNow={() => {
            const catalogEl = document.getElementById('product-catalog');
            catalogEl?.scrollIntoView({ behavior: 'smooth' });
          }}
          onOpenAiStylist={() => setAiStylistOpen(true)}
        />

        {/* Product Catalog Section */}
        <section id="product-catalog" className="max-w-7xl mx-auto px-6 sm:px-10 lg:px-12 pt-8 space-y-8">
          {/* Catalog Controls Row */}
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 pb-6 border-b border-[#E5E3E0]">
            <div>
              <h1 className="text-3xl sm:text-4xl font-serif text-[#1A1A1A] mb-2 capitalize">
                {activeCategory === 'all' ? 'Objects of Utility' : `${activeCategory} Collection`}
              </h1>
              <p className="text-neutral-400 text-xs sm:text-sm italic">
                Curated essentials for the modern sanctuary. Displaying {filteredProducts.length} Objects.
              </p>
            </div>

            {/* Price Filter Slider & Sort Dropdown */}
            <div className="flex flex-wrap items-center gap-6 text-xs font-medium">
              <div className="flex items-center gap-3 bg-white px-4 py-2 rounded-full border border-[#E5E3E0]">
                <span className="text-neutral-500 uppercase text-[10px] tracking-widest font-bold">Max Price: <strong className="text-[#1A1A1A] font-sans">${priceRange}</strong></span>
                <input
                  type="range"
                  min={30}
                  max={300}
                  step={10}
                  value={priceRange}
                  onChange={(e) => setPriceRange(Number(e.target.value))}
                  className="w-24 accent-[#1A1A1A] cursor-pointer"
                />
              </div>

              <div className="flex items-center gap-2">
                <span className="text-neutral-400 uppercase text-[10px] font-bold tracking-widest">Sort:</span>
                <select
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value)}
                  className="bg-transparent border-b border-[#1A1A1A] text-[#1A1A1A] py-1 px-2 text-xs focus:outline-none"
                >
                  <option value="featured">Newest First</option>
                  <option value="price-asc">Price: Low to High</option>
                  <option value="price-desc">Price: High to Low</option>
                  <option value="rating">Highest Rated</option>
                </select>
              </div>
            </div>
          </div>

          {/* Product Grid */}
          {loadingProducts ? (
            <div className="text-center py-24 space-y-3">
              <RefreshCw className="w-6 h-6 text-[#1A1A1A] animate-spin mx-auto" />
              <p className="text-xs font-medium uppercase tracking-widest text-neutral-500">Loading catalog from Lumière Studio API...</p>
            </div>
          ) : filteredProducts.length === 0 ? (
            <div className="bg-white rounded-lg p-12 text-center border border-[#E5E3E0] max-w-lg mx-auto space-y-4">
              <ShoppingBag className="w-10 h-10 text-neutral-300 mx-auto" />
              <h3 className="text-base font-serif text-[#1A1A1A]">No objects match your criteria</h3>
              <p className="text-xs text-neutral-500">Try adjusting your max price slider or filter category.</p>
              <button
                onClick={() => {
                  setActiveCategory('all');
                  setSearchQuery('');
                  setPriceRange(300);
                }}
                className="px-5 py-2.5 bg-[#1A1A1A] text-white text-[10px] font-bold uppercase tracking-widest rounded-sm"
              >
                Reset Filters
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-8">
              {filteredProducts.map(product => (
                <ProductCard
                  key={product.id}
                  product={product}
                  onSelectProduct={(p) => setSelectedProduct(p)}
                  onAddToCart={(p) => handleAddToCart(p, 1)}
                  isWishlisted={wishlistIds.includes(product.id)}
                  onToggleWishlist={handleToggleWishlist}
                />
              ))}
            </div>
          )}
        </section>
      </main>

      {/* Footer */}
      <footer id="main-footer" className="bg-[#1A1A1A] text-neutral-400 text-xs py-14 px-6 sm:px-10 lg:px-12 border-t border-neutral-800">
        <div className="max-w-7xl mx-auto grid grid-cols-1 md:grid-cols-4 gap-10 mb-10">
          <div className="space-y-3">
            <span className="text-xl font-serif text-white tracking-tighter font-bold uppercase block">Lumière Studio</span>
            <p className="text-neutral-400 leading-relaxed font-light text-xs">
              Curated essentials for the modern sanctuary. Studio audio acoustics, Italian leather accessories, and natural organic textiles.
            </p>
          </div>

          <div>
            <h4 className="text-white text-[10px] font-bold uppercase tracking-widest mb-4">Collection</h4>
            <ul className="space-y-2.5 text-xs">
              <li><button onClick={() => setActiveCategory('electronics')} className="hover:text-white transition">Audio & Tech</button></li>
              <li><button onClick={() => setActiveCategory('apparel')} className="hover:text-white transition">Textiles & Apparel</button></li>
              <li><button onClick={() => setActiveCategory('accessories')} className="hover:text-white transition">Leather Goods</button></li>
              <li><button onClick={() => setActiveCategory('home')} className="hover:text-white transition">Ceramics & Living</button></li>
            </ul>
          </div>

          <div>
            <h4 className="text-white text-[10px] font-bold uppercase tracking-widest mb-4">Customer Care</h4>
            <ul className="space-y-2.5 text-xs">
              <li><a href="#" className="hover:text-white transition">Order Tracking & Dispatch</a></li>
              <li><a href="#" className="hover:text-white transition">Complimentary Returns</a></li>
              <li><a href="#" className="hover:text-white transition">Shipping Policy</a></li>
              <li><a href="#" className="hover:text-white transition">Terms of Service</a></li>
            </ul>
          </div>

          <div>
            <h4 className="text-white text-[10px] font-bold uppercase tracking-widest mb-3">Newsletter</h4>
            <p className="text-neutral-400 text-xs mb-3">Join our circle for seasonal archive launches.</p>
            <div className="flex gap-2">
              <input type="email" placeholder="Email address" className="bg-white/10 border border-white/20 rounded-sm px-3 py-2 text-xs text-white placeholder-neutral-500 focus:outline-none w-full" />
              <button className="bg-white text-[#1A1A1A] px-4 py-2 text-[10px] font-bold uppercase tracking-widest whitespace-nowrap hover:bg-neutral-200 transition">
                Subscribe
              </button>
            </div>
          </div>
        </div>

        <div className="max-w-7xl mx-auto border-t border-neutral-800 pt-6 flex flex-col sm:flex-row justify-between items-center text-[10px] font-medium uppercase tracking-[0.2em] text-neutral-500 gap-4">
          <span>&copy; 2026 Lumière Studio &bull; All Rights Reserved</span>
          <div className="flex items-center gap-2">
            <span className="w-2 h-2 bg-emerald-500 rounded-full"></span>
            <span className="text-white">Store Open &bull; NYC</span>
          </div>
        </div>
      </footer>

      {/* Modals & Drawers */}
      <ProductDetailsModal
        product={selectedProduct}
        onClose={() => setSelectedProduct(null)}
        onAddToCart={(p, qty, color, size) => handleAddToCart(p, qty, color, size)}
        onBuyNow={(p, qty, color, size) => {
          handleAddToCart(p, qty, color, size);
          setSelectedProduct(null);
          setCheckoutOpen(true);
        }}
        isWishlisted={selectedProduct ? wishlistIds.includes(selectedProduct.id) : false}
        onToggleWishlist={handleToggleWishlist}
        relatedProducts={products.filter(p => selectedProduct && p.category === selectedProduct.category && p.id !== selectedProduct.id).slice(0, 4)}
        onSelectProduct={(p) => setSelectedProduct(p)}
      />

      <CartDrawer
        isOpen={cartDrawerOpen}
        onClose={() => setCartDrawerOpen(false)}
        cartItems={cartItems}
        onUpdateQuantity={handleUpdateQuantity}
        onRemoveItem={handleRemoveCartItem}
        onClearCart={handleClearCart}
        onCheckout={(coupon) => {
          setAppliedCoupon(coupon);
          setCheckoutOpen(true);
        }}
      />

      <CheckoutModal
        isOpen={checkoutOpen}
        onClose={() => setCheckoutOpen(false)}
        cartItems={cartItems}
        user={user}
        appliedCouponCode={appliedCoupon}
        onOrderSuccess={(order) => {
          handleClearCart();
          addToast('info', 'Order Confirmed', `Order #${order.id} placed successfully!`);
        }}
      />

      <AuthModal
        isOpen={authModalOpen}
        onClose={() => setAuthModalOpen(false)}
        onLoginSuccess={(loggedInUser) => {
          setUser(loggedInUser);
          addToast('info', 'Welcome Back', `Logged in as ${loggedInUser.name}`);
        }}
      />

      <UserAccountModal
        isOpen={accountModalOpen}
        onClose={() => setAccountModalOpen(false)}
        user={user!}
        onLogout={() => {
          setUser(null);
          addToast('info', 'Signed Out', 'You have been logged out.');
        }}
        wishlistProducts={products.filter(p => wishlistIds.includes(p.id))}
        onSelectProduct={(p) => setSelectedProduct(p)}
      />

      <AiStylistDrawer
        isOpen={aiStylistOpen}
        onClose={() => setAiStylistOpen(false)}
        products={products}
        onAddToCart={(p) => handleAddToCart(p, 1)}
        onSelectProduct={(p) => setSelectedProduct(p)}
      />

      <NotificationToast toasts={toasts} onDismiss={(id) => setToasts(toasts.filter(t => t.id !== id))} />
    </div>
  );
}
