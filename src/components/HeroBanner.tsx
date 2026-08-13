import React from 'react';
import { ArrowRight, Sparkles, ShieldCheck, Truck, RefreshCw } from 'lucide-react';

interface HeroBannerProps {
  onShopNow: () => void;
  onOpenAiStylist: () => void;
}

export const HeroBanner: React.FC<HeroBannerProps> = ({ onShopNow, onOpenAiStylist }) => {
  return (
    <section id="hero-banner" className="relative bg-[#1A1A1A] text-white overflow-hidden my-6 mx-4 sm:mx-8 lg:mx-12 rounded-lg shadow-sm">
      <div className="relative max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-8 items-center p-8 sm:p-12 lg:p-16">
        {/* Left Text Content */}
        <div className="lg:col-span-7 space-y-6">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/10 border border-white/20 text-white text-[10px] font-bold uppercase tracking-widest">
            <Sparkles className="w-3.5 h-3.5 text-amber-200" />
            <span>Objects of Utility &bull; Archive 2026</span>
          </div>

          <h1 className="text-3xl sm:text-4xl lg:text-5xl font-serif tracking-tight leading-tight text-white">
            Curated essentials for the modern sanctuary.
          </h1>

          <p className="text-neutral-300 text-sm sm:text-base font-light leading-relaxed max-w-xl">
            Pure forms, natural textiles, beryllium studio acoustics, and handcrafted leather goods designed for timeless utility.
          </p>

          <div className="pt-2 flex flex-wrap gap-4">
            <button
              id="hero-shop-now-btn"
              onClick={onShopNow}
              className="px-6 py-3 bg-white text-[#1A1A1A] font-bold text-xs uppercase tracking-widest hover:bg-neutral-200 transition flex items-center gap-2 group"
            >
              <span>Explore Collection</span>
              <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" />
            </button>

            <button
              id="hero-ai-assistant-btn"
              onClick={onOpenAiStylist}
              className="px-6 py-3 bg-transparent text-white border border-white/30 font-bold text-xs uppercase tracking-widest hover:border-white transition flex items-center gap-2"
            >
              <Sparkles className="w-3.5 h-3.5 text-amber-200" />
              <span>AI Shopping Assistant</span>
            </button>
          </div>

          {/* Value Highlights */}
          <div className="pt-6 border-t border-white/10 grid grid-cols-3 gap-4 text-[10px] font-medium uppercase tracking-widest text-neutral-400">
            <div className="flex items-center gap-2">
              <Truck className="w-3.5 h-3.5 text-white flex-shrink-0" />
              <span>Free Delivery</span>
            </div>
            <div className="flex items-center gap-2">
              <ShieldCheck className="w-3.5 h-3.5 text-white flex-shrink-0" />
              <span>Authentic Design</span>
            </div>
            <div className="flex items-center gap-2">
              <RefreshCw className="w-3.5 h-3.5 text-white flex-shrink-0" />
              <span>30-Day Returns</span>
            </div>
          </div>
        </div>

        {/* Right Hero Image Card */}
        <div className="lg:col-span-5 relative">
          <div className="relative rounded bg-[#F0EFED] overflow-hidden aspect-4/3 sm:aspect-16/10 lg:aspect-square flex items-center justify-center p-4">
            <img
              src="/src/assets/images/store_hero_banner_1785482945347.jpg"
              alt="Lumière Studio Showcase"
              className="w-full h-full object-cover rounded hover:scale-105 transition duration-700"
              referrerPolicy="no-referrer"
            />
            
            {/* Minimal Badge Overlay */}
            <div className="absolute bottom-4 left-4 bg-white/95 backdrop-blur-md px-3.5 py-2 rounded-sm text-[#1A1A1A] text-xs font-medium border border-neutral-200 shadow-xs flex items-center gap-3">
              <div>
                <p className="font-bold uppercase text-[10px] tracking-wider text-neutral-400">Featured Object</p>
                <p className="font-serif font-bold text-sm">SoundSphere Wireless</p>
              </div>
              <span className="font-sans text-xs font-bold bg-[#1A1A1A] text-white px-2 py-1">$249</span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
