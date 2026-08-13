import React, { useState } from 'react';
import { Heart, Eye, ShoppingBag, Check } from 'lucide-react';
import { Product } from '../types';

interface ProductCardProps {
  product: Product;
  onSelectProduct: (product: Product) => void;
  onAddToCart: (product: Product) => void;
  isWishlisted: boolean;
  onToggleWishlist: (product: Product) => void;
}

export const ProductCard: React.FC<ProductCardProps> = ({
  product,
  onSelectProduct,
  onAddToCart,
  isWishlisted,
  onToggleWishlist
}) => {
  const [addedAnimation, setAddedAnimation] = useState(false);

  const handleAddToCart = (e: React.MouseEvent) => {
    e.stopPropagation();
    onAddToCart(product);
    setAddedAnimation(true);
    setTimeout(() => setAddedAnimation(false), 1500);
  };

  const discountPercent = product.originalPrice
    ? Math.round(((product.originalPrice - product.price) / product.originalPrice) * 100)
    : null;

  return (
    <div
      id={`product-card-${product.id}`}
      onClick={() => onSelectProduct(product)}
      className="group bg-transparent cursor-pointer flex flex-col justify-between relative transition-transform duration-300"
    >
      {/* Aspect Ratio 4:5 minimal image container */}
      <div className="aspect-[4/5] bg-[#F0EFED] flex items-center justify-center mb-4 relative overflow-hidden rounded-sm">
        <img
          src={product.image}
          alt={product.name}
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700 ease-out"
          referrerPolicy="no-referrer"
        />

        {/* Minimal Tags */}
        <div className="absolute bottom-3 left-3 flex flex-col gap-1 z-10">
          {product.isNew && (
            <span className="bg-white text-[10px] font-bold px-2 py-1 rounded-sm uppercase tracking-tighter text-[#1A1A1A] shadow-xs">
              New Arrival
            </span>
          )}
          {discountPercent && (
            <span className="bg-[#1A1A1A] text-white text-[10px] font-bold px-2 py-0.5 rounded-sm uppercase tracking-tighter">
              -{discountPercent}%
            </span>
          )}
        </div>

        {/* Wishlist Icon */}
        <button
          id={`wishlist-btn-${product.id}`}
          onClick={(e) => {
            e.stopPropagation();
            onToggleWishlist(product);
          }}
          className={`absolute top-3 right-3 p-2 rounded-full transition-colors z-10 ${
            isWishlisted
              ? 'bg-[#1A1A1A] text-white'
              : 'bg-white/80 text-neutral-600 hover:text-[#1A1A1A] hover:bg-white'
          }`}
          title={isWishlisted ? 'Saved' : 'Save Object'}
        >
          <Heart className={`w-3.5 h-3.5 ${isWishlisted ? 'fill-white' : ''}`} />
        </button>

        {/* Quick View Button on Hover */}
        <div className="absolute inset-x-3 bottom-3 opacity-0 group-hover:opacity-100 transition-opacity duration-300 z-10 hidden sm:block">
          <button
            id={`quick-view-btn-${product.id}`}
            onClick={(e) => {
              e.stopPropagation();
              onSelectProduct(product);
            }}
            className="w-full py-2 bg-white/95 text-[#1A1A1A] text-[10px] font-bold uppercase tracking-widest border border-neutral-200 hover:bg-[#1A1A1A] hover:text-white transition flex items-center justify-center gap-1.5"
          >
            <Eye className="w-3.5 h-3.5" />
            <span>Quick View</span>
          </button>
        </div>
      </div>

      {/* Info Header & Price */}
      <div className="space-y-1">
        <div className="flex justify-between items-start gap-2">
          <div>
            <h4 className="text-sm font-medium text-[#1A1A1A] group-hover:underline underline-offset-4 decoration-1">
              {product.name}
            </h4>
            <p className="text-xs text-neutral-400 capitalize">{product.category}</p>
          </div>
          <div className="text-right flex-shrink-0">
            <span className="text-sm font-medium text-[#1A1A1A] block">
              ${product.price.toFixed(2)}
            </span>
            {product.originalPrice && (
              <span className="text-xs text-neutral-400 line-through block">
                ${product.originalPrice.toFixed(2)}
              </span>
            )}
          </div>
        </div>

        {/* Quick Add Button */}
        <div className="pt-2 flex items-center justify-between">
          <span className="text-[10px] font-bold uppercase tracking-widest text-neutral-400">
            {product.stock <= 5 ? `Low Stock (${product.stock})` : 'Available'}
          </span>

          <button
            id={`add-to-cart-btn-${product.id}`}
            onClick={handleAddToCart}
            className={`px-3 py-1.5 text-[10px] font-bold uppercase tracking-widest transition rounded-sm flex items-center gap-1 ${
              addedAnimation
                ? 'bg-emerald-800 text-white'
                : 'bg-[#1A1A1A] text-white hover:bg-neutral-800'
            }`}
          >
            {addedAnimation ? (
              <>
                <Check className="w-3 h-3" />
                <span>Added</span>
              </>
            ) : (
              <>
                <ShoppingBag className="w-3 h-3" />
                <span>+ Add</span>
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
};
