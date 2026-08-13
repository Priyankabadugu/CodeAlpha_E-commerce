import React, { useState } from 'react';
import { X, Trash2, ShoppingBag, ArrowRight, Tag, Check, Sparkles } from 'lucide-react';
import { CartItem } from '../types';

interface CartDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  cartItems: CartItem[];
  onUpdateQuantity: (productId: string, quantity: number) => void;
  onRemoveItem: (productId: string) => void;
  onClearCart: () => void;
  onCheckout: (couponCode?: string) => void;
}

export const CartDrawer: React.FC<CartDrawerProps> = ({
  isOpen,
  onClose,
  cartItems,
  onUpdateQuantity,
  onRemoveItem,
  onClearCart,
  onCheckout
}) => {
  if (!isOpen) return null;

  const [couponInput, setCouponInput] = useState('');
  const [appliedCoupon, setAppliedCoupon] = useState<string | null>(null);
  const [couponError, setCouponError] = useState<string | null>(null);

  const subtotal = cartItems.reduce((acc, item) => acc + item.product.price * item.quantity, 0);

  let discount = 0;
  if (appliedCoupon === 'SUMMER20') {
    discount = subtotal * 0.20;
  } else if (appliedCoupon === 'WELCOME10') {
    discount = 10.00;
  }

  const freeShippingThreshold = 50.00;
  const remainingForFreeShipping = Math.max(0, freeShippingThreshold - (subtotal - discount));
  const shippingFee = (subtotal - discount) >= freeShippingThreshold || cartItems.length === 0 ? 0 : 9.99;
  const tax = (subtotal - discount) * 0.08;
  const grandTotal = Math.max(0, subtotal - discount + shippingFee + tax);

  const handleApplyCoupon = (e: React.FormEvent) => {
    e.preventDefault();
    setCouponError(null);
    const code = couponInput.trim().toUpperCase();
    if (code === 'SUMMER20' || code === 'WELCOME10') {
      setAppliedCoupon(code);
      setCouponInput('');
    } else {
      setCouponError('Invalid coupon code. Try SUMMER20');
    }
  };

  return (
    <div id="cart-drawer-backdrop" className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex justify-end animate-in fade-in duration-200">
      <div id="cart-drawer-panel" className="bg-white w-full max-w-md h-full flex flex-col justify-between shadow-2xl relative animate-in slide-in-from-right duration-300">
        
        {/* Header */}
        <div className="p-5 border-b border-zinc-200 flex items-center justify-between bg-zinc-50">
          <div className="flex items-center gap-2">
            <ShoppingBag className="w-5 h-5 text-zinc-900" />
            <h2 className="text-lg font-bold font-serif text-zinc-900">Your Shopping Cart</h2>
            <span className="px-2 py-0.5 bg-zinc-200 text-zinc-800 text-xs font-bold rounded-full">
              {cartItems.reduce((acc, item) => acc + item.quantity, 0)}
            </span>
          </div>
          <button
            id="close-cart-drawer-btn"
            onClick={onClose}
            className="p-2 text-zinc-500 hover:text-zinc-900 hover:bg-zinc-200 rounded-full transition"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Free Shipping Meter */}
        <div className="bg-amber-50 px-5 py-3 border-b border-amber-100 text-xs text-amber-900 font-medium">
          {remainingForFreeShipping > 0 ? (
            <p className="flex items-center gap-1.5">
              <span>Add <strong className="font-bold">${remainingForFreeShipping.toFixed(2)}</strong> more to get <strong className="font-bold text-amber-700">FREE Shipping!</strong></span>
            </p>
          ) : (
            <p className="flex items-center gap-1.5 text-emerald-800 font-bold">
              <Check className="w-4 h-4 text-emerald-600" />
              <span>Congratulations! You unlocked FREE Express Shipping!</span>
            </p>
          )}
          <div className="w-full bg-amber-200 rounded-full h-1.5 mt-1.5 overflow-hidden">
            <div
              className="bg-amber-600 h-1.5 rounded-full transition-all duration-500"
              style={{ width: `${Math.min(100, ((subtotal - discount) / freeShippingThreshold) * 100)}%` }}
            />
          </div>
        </div>

        {/* Items List */}
        <div className="flex-1 overflow-y-auto p-5 space-y-4">
          {cartItems.length === 0 ? (
            <div className="text-center py-16 space-y-3">
              <div className="w-16 h-16 bg-zinc-100 rounded-full flex items-center justify-center mx-auto text-zinc-400">
                <ShoppingBag className="w-8 h-8" />
              </div>
              <p className="text-base font-bold text-zinc-800">Your cart is empty</p>
              <p className="text-xs text-zinc-500 max-w-xs mx-auto font-light">
                Explore our catalog to discover elevated audio, apparel, and lifestyle items.
              </p>
            </div>
          ) : (
            cartItems.map((item, idx) => (
              <div
                key={`${item.productId}-${idx}`}
                className="flex gap-4 p-3 bg-zinc-50 rounded-2xl border border-zinc-200/80 items-center"
              >
                <img
                  src={item.product.image}
                  alt={item.product.name}
                  className="w-16 h-16 object-cover rounded-xl border border-zinc-200 bg-white"
                  referrerPolicy="no-referrer"
                />
                <div className="flex-1 min-w-0">
                  <h4 className="text-xs font-bold text-zinc-900 truncate">{item.product.name}</h4>
                  <p className="text-[11px] text-zinc-500">
                    {item.selectedColor && `Color: ${item.selectedColor}`}
                    {item.selectedSize && ` • Size: ${item.selectedSize}`}
                  </p>
                  <p className="text-xs font-serif font-bold text-zinc-900 mt-1">
                    ${(item.product.price * item.quantity).toFixed(2)}
                  </p>
                </div>

                {/* Quantity Controls */}
                <div className="flex flex-col items-end gap-2">
                  <button
                    onClick={() => onRemoveItem(item.productId)}
                    className="text-zinc-400 hover:text-rose-600 p-1 transition"
                    title="Remove item"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                  <div className="flex items-center border border-zinc-300 rounded-lg bg-white px-1">
                    <button
                      onClick={() => onUpdateQuantity(item.productId, item.quantity - 1)}
                      className="px-1.5 py-0.5 text-xs text-zinc-600 hover:text-zinc-900 font-bold"
                    >
                      -
                    </button>
                    <span className="px-2 text-xs font-bold text-zinc-900 min-w-[1.2rem] text-center">
                      {item.quantity}
                    </span>
                    <button
                      onClick={() => onUpdateQuantity(item.productId, item.quantity + 1)}
                      className="px-1.5 py-0.5 text-xs text-zinc-600 hover:text-zinc-900 font-bold"
                    >
                      +
                    </button>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>

        {/* Footer & Order Summary */}
        {cartItems.length > 0 && (
          <div className="p-5 border-t border-zinc-200 bg-white space-y-4 shadow-lg">
            {/* Promo Code Form */}
            <form onSubmit={handleApplyCoupon} className="flex gap-2">
              <div className="relative flex-1">
                <Tag className="w-3.5 h-3.5 text-zinc-400 absolute left-3 top-3" />
                <input
                  type="text"
                  placeholder="Promo Code (e.g. SUMMER20)"
                  value={couponInput}
                  onChange={(e) => setCouponInput(e.target.value)}
                  className="w-full pl-8 pr-3 py-2 text-xs bg-zinc-100 border border-zinc-200 rounded-xl font-mono text-zinc-900 uppercase"
                />
              </div>
              <button
                type="submit"
                className="px-4 py-2 bg-zinc-900 hover:bg-zinc-800 text-white text-xs font-bold rounded-xl transition"
              >
                Apply
              </button>
            </form>

            {appliedCoupon && (
              <div className="p-2 bg-emerald-50 border border-emerald-200 rounded-lg text-xs text-emerald-800 flex items-center justify-between">
                <span className="font-medium">Coupon '{appliedCoupon}' Applied!</span>
                <button
                  onClick={() => setAppliedCoupon(null)}
                  className="text-rose-600 font-bold hover:underline"
                >
                  Remove
                </button>
              </div>
            )}

            {couponError && (
              <p className="text-[11px] text-rose-600 font-medium">{couponError}</p>
            )}

            {/* Calculations */}
            <div className="space-y-1.5 text-xs text-zinc-600 pt-1">
              <div className="flex justify-between">
                <span>Subtotal</span>
                <span className="font-bold text-zinc-900">${subtotal.toFixed(2)}</span>
              </div>
              {discount > 0 && (
                <div className="flex justify-between text-emerald-700 font-semibold">
                  <span>Discount</span>
                  <span>-${discount.toFixed(2)}</span>
                </div>
              )}
              <div className="flex justify-between">
                <span>Estimated Tax (8%)</span>
                <span>${tax.toFixed(2)}</span>
              </div>
              <div className="flex justify-between">
                <span>Shipping</span>
                <span>{shippingFee === 0 ? 'FREE' : `$${shippingFee.toFixed(2)}`}</span>
              </div>
              <div className="flex justify-between text-base font-bold text-zinc-900 pt-2 border-t border-zinc-200 font-serif">
                <span>Total</span>
                <span>${grandTotal.toFixed(2)}</span>
              </div>
            </div>

            {/* Actions */}
            <div className="space-y-2">
              <button
                id="cart-proceed-checkout-btn"
                onClick={() => {
                  onCheckout(appliedCoupon || undefined);
                  onClose();
                }}
                className="w-full py-3.5 bg-zinc-900 hover:bg-zinc-800 text-white font-bold text-sm rounded-xl transition flex items-center justify-center gap-2 shadow-md"
              >
                <span>Proceed to Checkout</span>
                <ArrowRight className="w-4 h-4" />
              </button>

              <button
                onClick={onClearCart}
                className="w-full py-2 text-xs font-semibold text-zinc-400 hover:text-rose-600 transition"
              >
                Clear Cart
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
