import React, { useState } from 'react';
import { ShoppingBag, Search, User, Heart, Sparkles, Menu, X } from 'lucide-react';
import { User as UserType } from '../types';

interface HeaderProps {
  activeCategory: string;
  onSelectCategory: (cat: string) => void;
  searchQuery: string;
  onSearchChange: (q: string) => void;
  cartCount: number;
  wishlistCount: number;
  onOpenCart: () => void;
  onOpenAuth: () => void;
  onOpenAccount: () => void;
  onOpenAiStylist: () => void;
  user: UserType | null;
}

const CATEGORIES: { id: string; label: string }[] = [
  { id: 'all', label: 'All Objects' },
  { id: 'electronics', label: 'Audio & Tech' },
  { id: 'apparel', label: 'Textiles & Apparel' },
  { id: 'accessories', label: 'Leather Goods' },
  { id: 'footwear', label: 'Footwear' },
  { id: 'home', label: 'Ceramics & Living' }
];

export const Header: React.FC<HeaderProps> = ({
  activeCategory,
  onSelectCategory,
  searchQuery,
  onSearchChange,
  cartCount,
  wishlistCount,
  onOpenCart,
  onOpenAuth,
  onOpenAccount,
  onOpenAiStylist,
  user
}) => {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [searchFocused, setSearchFocused] = useState(false);

  return (
    <header id="main-header" className="sticky top-0 z-40 bg-[#F9F8F6]/95 backdrop-blur-md border-b border-[#E5E3E0] transition-all">
      {/* Top Announcement Bar */}
      <div className="bg-[#1A1A1A] text-white text-[11px] py-2 px-6 text-center font-medium tracking-widest uppercase flex justify-between items-center max-w-7xl mx-auto">
        <span className="hidden sm:inline">Seasonal Archive Launch &bull; Enjoy Complimentary Express Shipping</span>
        <span className="sm:hidden mx-auto">Complimentary Express Shipping Over $50</span>
        <div className="hidden sm:flex items-center gap-4 text-neutral-400 text-[10px]">
          <span>Worldwide Shipping</span>
          <span>&bull;</span>
          <span>30-Day Guarantee</span>
        </div>
      </div>

      {/* Main Header Container */}
      <div className="max-w-7xl mx-auto px-6 sm:px-10 lg:px-12 h-20 flex items-center justify-between gap-6">
        {/* Left: Mobile Toggle & Brand Logo */}
        <div className="flex items-center gap-4">
          <button
            id="mobile-menu-toggle-btn"
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="md:hidden p-2 text-[#1A1A1A] hover:bg-[#F0EFED] rounded-full transition"
            aria-label="Toggle Navigation Menu"
          >
            {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>

          <a href="#" className="flex items-center gap-3 group">
            <span className="text-2xl font-serif tracking-tighter font-bold uppercase text-[#1A1A1A]">Lumière</span>
            <span className="hidden sm:inline-block text-[9px] font-bold uppercase tracking-[0.25em] text-neutral-400 border-l border-[#E5E3E0] pl-3 py-0.5">
              Studio
            </span>
          </a>
        </div>

        {/* Center Search Bar */}
        <div className="hidden md:flex flex-1 max-w-md relative">
          <div className={`relative w-full flex items-center rounded-full bg-white border transition-all ${
            searchFocused ? 'border-[#1A1A1A] ring-1 ring-[#1A1A1A]/10 shadow-sm' : 'border-[#E5E3E0]'
          }`}>
            <Search className="w-4 h-4 text-neutral-400 ml-4" />
            <input
              id="header-search-input"
              type="text"
              placeholder="Search objects, ceramics, leather, studio headphones..."
              value={searchQuery}
              onChange={(e) => onSearchChange(e.target.value)}
              onFocus={() => setSearchFocused(true)}
              onBlur={() => setSearchFocused(false)}
              className="w-full py-2 pl-2.5 pr-4 text-xs tracking-wide bg-transparent text-[#1A1A1A] placeholder-neutral-400 focus:outline-none"
            />
            {searchQuery && (
              <button
                onClick={() => onSearchChange('')}
                className="mr-3 text-xs text-neutral-400 hover:text-[#1A1A1A] bg-neutral-100 rounded-full w-4 h-4 flex items-center justify-center"
              >
                ✕
              </button>
            )}
          </div>
        </div>

        {/* Right Actions */}
        <div className="flex items-center gap-3">
          {/* AI Stylist */}
          <button
            id="ai-stylist-header-btn"
            onClick={onOpenAiStylist}
            className="flex items-center gap-2 px-3.5 py-1.5 rounded-full border border-[#E5E3E0] bg-white text-[#1A1A1A] hover:bg-[#1A1A1A] hover:text-white transition text-xs font-medium tracking-wide uppercase"
            title="Ask AI Shopping Stylist"
          >
            <Sparkles className="w-3.5 h-3.5" />
            <span className="hidden lg:inline text-[11px] font-bold tracking-wider">Stylist</span>
          </button>

          {/* Account */}
          {user ? (
            <button
              id="user-account-btn"
              onClick={onOpenAccount}
              className="flex items-center gap-2 px-3 py-1.5 rounded-full border border-[#E5E3E0] bg-white text-[#1A1A1A] hover:border-[#1A1A1A] transition text-xs"
              title="My Account"
            >
              {user.avatar ? (
                <img
                  src={user.avatar}
                  alt={user.name}
                  className="w-5 h-5 rounded-full object-cover"
                  referrerPolicy="no-referrer"
                />
              ) : (
                <User className="w-4 h-4" />
              )}
              <span className="hidden sm:inline text-xs font-medium text-[#1A1A1A] max-w-[80px] truncate">
                {user.name}
              </span>
            </button>
          ) : (
            <button
              id="auth-login-btn"
              onClick={onOpenAuth}
              className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-full border border-[#E5E3E0] bg-white text-[#1A1A1A] hover:bg-[#1A1A1A] hover:text-white text-xs font-medium uppercase tracking-wider transition"
            >
              <User className="w-3.5 h-3.5" />
              <span className="text-[11px]">Account</span>
            </button>
          )}

          {/* Cart Icon */}
          <button
            id="cart-drawer-toggle-btn"
            onClick={onOpenCart}
            className="relative p-2.5 rounded-full text-[#1A1A1A] hover:bg-[#F0EFED] transition cursor-pointer"
            title="Cart"
          >
            <ShoppingBag className="w-5 h-5" />
            {cartCount > 0 && (
              <span className="absolute top-0 right-0 bg-[#1A1A1A] text-white text-[10px] w-4 h-4 flex items-center justify-center rounded-full font-bold">
                {cartCount}
              </span>
            )}
          </button>
        </div>
      </div>

      {/* Category Nav */}
      <nav id="category-nav" className="border-t border-[#E5E3E0] bg-[#F9F8F6] hidden md:block">
        <div className="max-w-7xl mx-auto px-6 sm:px-10 lg:px-12 flex items-center justify-center gap-8 py-3">
          {CATEGORIES.map(cat => {
            const isActive = activeCategory === cat.id;
            return (
              <button
                key={cat.id}
                id={`cat-nav-btn-${cat.id}`}
                onClick={() => onSelectCategory(cat.id)}
                className={`text-xs font-medium uppercase tracking-widest transition-all ${
                  isActive
                    ? 'text-[#1A1A1A] underline underline-offset-8 decoration-1 font-bold'
                    : 'text-neutral-400 hover:text-[#1A1A1A]'
                }`}
              >
                {cat.label}
              </button>
            );
          })}
        </div>
      </nav>

      {/* Mobile Menu */}
      {mobileMenuOpen && (
        <div className="md:hidden border-t border-[#E5E3E0] bg-white px-6 py-6 space-y-5">
          <div className="relative">
            <Search className="w-4 h-4 text-neutral-400 absolute left-3 top-3" />
            <input
              type="text"
              placeholder="Search collection..."
              value={searchQuery}
              onChange={(e) => onSearchChange(e.target.value)}
              className="w-full py-2 pl-9 pr-4 text-xs bg-[#F0EFED] rounded-full text-[#1A1A1A] focus:outline-none"
            />
          </div>

          <div className="space-y-3 pt-2">
            <p className="text-[10px] font-bold text-neutral-400 uppercase tracking-widest mb-2">Categories</p>
            {CATEGORIES.map(cat => (
              <button
                key={cat.id}
                onClick={() => {
                  onSelectCategory(cat.id);
                  setMobileMenuOpen(false);
                }}
                className={`block w-full text-left text-xs uppercase tracking-widest py-1.5 transition ${
                  activeCategory === cat.id ? 'text-[#1A1A1A] font-bold underline' : 'text-neutral-500'
                }`}
              >
                {cat.label}
              </button>
            ))}
          </div>
        </div>
      )}
    </header>
  );
};
