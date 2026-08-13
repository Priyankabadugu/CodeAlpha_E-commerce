import React, { useState } from 'react';
import { X, Check, CreditCard, Truck, ShieldCheck, MapPin, Package, ArrowRight, Printer, Sparkles } from 'lucide-react';
import { CartItem, Address, Order, User } from '../types';

interface CheckoutModalProps {
  isOpen: boolean;
  onClose: () => void;
  cartItems: CartItem[];
  user: User | null;
  appliedCouponCode?: string;
  onOrderSuccess: (order: Order) => void;
}

export const CheckoutModal: React.FC<CheckoutModalProps> = ({
  isOpen,
  onClose,
  cartItems,
  user,
  appliedCouponCode,
  onOrderSuccess
}) => {
  if (!isOpen) return null;

  const [step, setStep] = useState<1 | 2 | 3 | 4>(1);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [createdOrder, setCreatedOrder] = useState<Order | null>(null);

  // Address State
  const [address, setAddress] = useState<Address>({
    fullName: user?.name || 'Sarah Jenkins',
    street: '742 Evergreen Terrace',
    city: 'San Francisco',
    state: 'CA',
    zipCode: '94107',
    country: 'United States',
    phone: '+1 (415) 555-0199'
  });

  // Shipping Speed
  const [shippingSpeed, setShippingSpeed] = useState<'standard' | 'express'>('standard');

  // Payment State
  const [paymentType, setPaymentType] = useState<'card' | 'paypal' | 'cod'>('card');
  const [cardNumber, setCardNumber] = useState('4242 •••• •••• 4242');
  const [cardExpiry, setCardExpiry] = useState('12/28');
  const [cardCvc, setCardCvc] = useState('888');

  // Order Totals
  const subtotal = cartItems.reduce((acc, item) => acc + item.product.price * item.quantity, 0);
  let discount = 0;
  if (appliedCouponCode === 'SUMMER20') discount = subtotal * 0.20;
  else if (appliedCouponCode === 'WELCOME10') discount = 10.00;

  const shippingCost = shippingSpeed === 'express' ? 12.99 : (subtotal >= 50 ? 0 : 9.99);
  const tax = (subtotal - discount) * 0.08;
  const finalTotal = Math.max(0, subtotal - discount + shippingCost + tax);

  const handleSubmitOrder = async () => {
    setIsSubmitting(true);
    try {
      const res = await fetch('/api/orders', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...(user?.token ? { Authorization: `Bearer ${user.token}` } : {})
        },
        body: JSON.stringify({
          items: cartItems,
          shippingAddress: address,
          paymentMethod: paymentType === 'card' ? `Credit Card (•••• ${cardNumber.slice(-4)})` : paymentType === 'paypal' ? 'PayPal Account' : 'Cash on Delivery',
          couponCode: appliedCouponCode
        })
      });

      const data = await res.json();
      if (data.success && data.order) {
        setCreatedOrder(data.order);
        onOrderSuccess(data.order);
      }
    } catch (err) {
      console.error('Failed to submit order:', err);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div id="checkout-modal-backdrop" className="fixed inset-0 z-50 bg-black/70 backdrop-blur-xs flex items-center justify-center p-4 sm:p-6 overflow-y-auto animate-in fade-in duration-200">
      <div id="checkout-modal-container" className="bg-white rounded-3xl max-w-2xl w-full max-h-[92vh] overflow-y-auto shadow-2xl border border-zinc-200 my-auto relative">
        
        {/* Header */}
        <div className="p-6 border-b border-zinc-200 flex items-center justify-between bg-zinc-50 rounded-t-3xl">
          <div>
            <h2 className="text-xl font-bold font-serif text-zinc-900">Checkout & Order Processing</h2>
            <p className="text-xs text-zinc-500 font-light">
              {createdOrder ? 'Order Confirmed!' : `Step ${step} of 3 • Secure 256-bit SSL Encryption`}
            </p>
          </div>
          <button
            onClick={onClose}
            className="p-2 text-zinc-400 hover:text-zinc-900 rounded-full hover:bg-zinc-200 transition"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Step Progress Bar (Only before success) */}
        {!createdOrder && (
          <div className="px-6 py-3 bg-zinc-100 border-b border-zinc-200 flex items-center justify-between text-xs text-zinc-600 font-medium">
            <button
              onClick={() => setStep(1)}
              className={`flex items-center gap-1.5 ${step >= 1 ? 'text-zinc-900 font-bold' : ''}`}
            >
              <span className={`w-5 h-5 rounded-full flex items-center justify-center text-[10px] ${step >= 1 ? 'bg-zinc-900 text-white' : 'bg-zinc-300'}`}>1</span>
              <span>Shipping</span>
            </button>
            <span className="text-zinc-300">/</span>
            <button
              onClick={() => setStep(2)}
              className={`flex items-center gap-1.5 ${step >= 2 ? 'text-zinc-900 font-bold' : ''}`}
            >
              <span className={`w-5 h-5 rounded-full flex items-center justify-center text-[10px] ${step >= 2 ? 'bg-zinc-900 text-white' : 'bg-zinc-300'}`}>2</span>
              <span>Delivery</span>
            </button>
            <span className="text-zinc-300">/</span>
            <button
              onClick={() => setStep(3)}
              className={`flex items-center gap-1.5 ${step >= 3 ? 'text-zinc-900 font-bold' : ''}`}
            >
              <span className={`w-5 h-5 rounded-full flex items-center justify-center text-[10px] ${step >= 3 ? 'bg-zinc-900 text-white' : 'bg-zinc-300'}`}>3</span>
              <span>Payment</span>
            </button>
          </div>
        )}

        <div className="p-6 space-y-6">
          {/* Order Success Screen */}
          {createdOrder ? (
            <div className="text-center py-6 space-y-6 animate-in zoom-in-95">
              <div className="w-20 h-20 bg-emerald-100 text-emerald-600 rounded-full flex items-center justify-center mx-auto shadow-inner">
                <Check className="w-10 h-10" />
              </div>

              <div>
                <span className="px-3 py-1 bg-emerald-100 text-emerald-800 font-bold text-xs rounded-full uppercase tracking-wider">
                  Order Successfully Placed
                </span>
                <h3 className="text-2xl font-bold font-serif text-zinc-900 mt-2">
                  Thank You for Shopping with Lumina!
                </h3>
                <p className="text-xs text-zinc-500 mt-1">
                  Order ID: <strong className="font-mono text-zinc-900">{createdOrder.id}</strong> • Tracking Number: <strong className="font-mono text-amber-700">{createdOrder.trackingNumber}</strong>
                </p>
              </div>

              {/* Order Status Timeline Simulator */}
              <div className="bg-zinc-50 p-4 rounded-2xl border border-zinc-200 text-left max-w-lg mx-auto space-y-3">
                <p className="text-xs font-bold uppercase tracking-wider text-zinc-700">Estimated Delivery: {createdOrder.estimatedDelivery}</p>
                <div className="grid grid-cols-3 gap-2 text-center text-[11px]">
                  <div className="bg-emerald-600 text-white p-2 rounded-lg font-bold">
                    1. Processing
                  </div>
                  <div className="bg-zinc-200 text-zinc-600 p-2 rounded-lg font-medium">
                    2. Shipped
                  </div>
                  <div className="bg-zinc-200 text-zinc-600 p-2 rounded-lg font-medium">
                    3. Delivered
                  </div>
                </div>
              </div>

              {/* Items Summary Receipt */}
              <div className="bg-zinc-50 p-4 rounded-2xl border border-zinc-200 text-left space-y-2 text-xs">
                <p className="font-bold text-zinc-800 border-b border-zinc-200 pb-2">Order Items ({createdOrder.items.length})</p>
                {createdOrder.items.map((it, idx) => (
                  <div key={idx} className="flex justify-between items-center text-zinc-700">
                    <span>{it.quantity}x {it.name}</span>
                    <span className="font-bold">${(it.price * it.quantity).toFixed(2)}</span>
                  </div>
                ))}
                <div className="pt-2 border-t border-zinc-200 flex justify-between font-bold text-sm text-zinc-900 font-serif">
                  <span>Total Paid</span>
                  <span>${createdOrder.total.toFixed(2)}</span>
                </div>
              </div>

              <div className="flex gap-3 justify-center">
                <button
                  onClick={() => window.print()}
                  className="px-5 py-2.5 bg-zinc-100 hover:bg-zinc-200 text-zinc-800 font-bold text-xs rounded-xl flex items-center gap-2"
                >
                  <Printer className="w-4 h-4" />
                  <span>Print Receipt</span>
                </button>
                <button
                  onClick={onClose}
                  className="px-6 py-2.5 bg-zinc-900 hover:bg-zinc-800 text-white font-bold text-xs rounded-xl"
                >
                  Continue Shopping
                </button>
              </div>
            </div>
          ) : (
            <>
              {/* Step 1: Shipping Address */}
              {step === 1 && (
                <div className="space-y-4 animate-in fade-in">
                  <h3 className="text-sm font-bold text-zinc-900 flex items-center gap-2">
                    <MapPin className="w-4 h-4 text-amber-600" />
                    <span>Shipping Address</span>
                  </h3>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                    <div>
                      <label className="block text-zinc-600 font-semibold mb-1">Full Name</label>
                      <input
                        type="text"
                        value={address.fullName}
                        onChange={(e) => setAddress({ ...address, fullName: e.target.value })}
                        className="w-full p-2.5 bg-zinc-50 border border-zinc-300 rounded-xl font-medium"
                      />
                    </div>
                    <div>
                      <label className="block text-zinc-600 font-semibold mb-1">Phone Number</label>
                      <input
                        type="text"
                        value={address.phone}
                        onChange={(e) => setAddress({ ...address, phone: e.target.value })}
                        className="w-full p-2.5 bg-zinc-50 border border-zinc-300 rounded-xl font-medium"
                      />
                    </div>
                    <div className="sm:col-span-2">
                      <label className="block text-zinc-600 font-semibold mb-1">Street Address</label>
                      <input
                        type="text"
                        value={address.street}
                        onChange={(e) => setAddress({ ...address, street: e.target.value })}
                        className="w-full p-2.5 bg-zinc-50 border border-zinc-300 rounded-xl font-medium"
                      />
                    </div>
                    <div>
                      <label className="block text-zinc-600 font-semibold mb-1">City</label>
                      <input
                        type="text"
                        value={address.city}
                        onChange={(e) => setAddress({ ...address, city: e.target.value })}
                        className="w-full p-2.5 bg-zinc-50 border border-zinc-300 rounded-xl font-medium"
                      />
                    </div>
                    <div>
                      <label className="block text-zinc-600 font-semibold mb-1">State / Province</label>
                      <input
                        type="text"
                        value={address.state}
                        onChange={(e) => setAddress({ ...address, state: e.target.value })}
                        className="w-full p-2.5 bg-zinc-50 border border-zinc-300 rounded-xl font-medium"
                      />
                    </div>
                    <div>
                      <label className="block text-zinc-600 font-semibold mb-1">Postal ZIP Code</label>
                      <input
                        type="text"
                        value={address.zipCode}
                        onChange={(e) => setAddress({ ...address, zipCode: e.target.value })}
                        className="w-full p-2.5 bg-zinc-50 border border-zinc-300 rounded-xl font-medium"
                      />
                    </div>
                    <div>
                      <label className="block text-zinc-600 font-semibold mb-1">Country</label>
                      <input
                        type="text"
                        value={address.country}
                        onChange={(e) => setAddress({ ...address, country: e.target.value })}
                        className="w-full p-2.5 bg-zinc-50 border border-zinc-300 rounded-xl font-medium"
                      />
                    </div>
                  </div>

                  <button
                    onClick={() => setStep(2)}
                    className="w-full py-3 bg-zinc-900 hover:bg-zinc-800 text-white font-bold text-xs rounded-xl flex items-center justify-center gap-2 mt-4"
                  >
                    <span>Continue to Delivery Options</span>
                    <ArrowRight className="w-4 h-4" />
                  </button>
                </div>
              )}

              {/* Step 2: Shipping Speed */}
              {step === 2 && (
                <div className="space-y-4 animate-in fade-in">
                  <h3 className="text-sm font-bold text-zinc-900 flex items-center gap-2">
                    <Truck className="w-4 h-4 text-amber-600" />
                    <span>Select Delivery Method</span>
                  </h3>

                  <div className="space-y-3">
                    <label
                      onClick={() => setShippingSpeed('standard')}
                      className={`flex items-center justify-between p-4 rounded-2xl border cursor-pointer transition ${
                        shippingSpeed === 'standard' ? 'border-zinc-900 bg-zinc-50 ring-2 ring-zinc-900/10' : 'border-zinc-200'
                      }`}
                    >
                      <div className="flex items-center gap-3">
                        <input type="radio" checked={shippingSpeed === 'standard'} readOnly />
                        <div>
                          <p className="text-xs font-bold text-zinc-900">Standard Delivery (3-5 Business Days)</p>
                          <p className="text-[11px] text-zinc-500">Tracked ground transport</p>
                        </div>
                      </div>
                      <span className="text-xs font-bold text-emerald-700">{subtotal >= 50 ? 'FREE' : '$9.99'}</span>
                    </label>

                    <label
                      onClick={() => setShippingSpeed('express')}
                      className={`flex items-center justify-between p-4 rounded-2xl border cursor-pointer transition ${
                        shippingSpeed === 'express' ? 'border-zinc-900 bg-zinc-50 ring-2 ring-zinc-900/10' : 'border-zinc-200'
                      }`}
                    >
                      <div className="flex items-center gap-3">
                        <input type="radio" checked={shippingSpeed === 'express'} readOnly />
                        <div>
                          <p className="text-xs font-bold text-zinc-900">Express Priority Air (1-2 Business Days)</p>
                          <p className="text-[11px] text-zinc-500">Guaranteed swift air shipment</p>
                        </div>
                      </div>
                      <span className="text-xs font-bold text-zinc-900">$12.99</span>
                    </label>
                  </div>

                  <div className="flex gap-3 pt-2">
                    <button
                      onClick={() => setStep(1)}
                      className="px-4 py-3 bg-zinc-100 text-zinc-700 font-bold text-xs rounded-xl"
                    >
                      Back
                    </button>
                    <button
                      onClick={() => setStep(3)}
                      className="flex-1 py-3 bg-zinc-900 hover:bg-zinc-800 text-white font-bold text-xs rounded-xl flex items-center justify-center gap-2"
                    >
                      <span>Continue to Payment</span>
                      <ArrowRight className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              )}

              {/* Step 3: Payment Method */}
              {step === 3 && (
                <div className="space-y-4 animate-in fade-in">
                  <h3 className="text-sm font-bold text-zinc-900 flex items-center gap-2">
                    <CreditCard className="w-4 h-4 text-amber-600" />
                    <span>Payment Information</span>
                  </h3>

                  {/* Payment Type Tabs */}
                  <div className="grid grid-cols-3 gap-2">
                    <button
                      type="button"
                      onClick={() => setPaymentType('card')}
                      className={`p-2.5 rounded-xl border text-xs font-bold text-center transition ${
                        paymentType === 'card' ? 'border-zinc-900 bg-zinc-900 text-white' : 'border-zinc-200 bg-zinc-50 text-zinc-700'
                      }`}
                    >
                      Credit Card
                    </button>
                    <button
                      type="button"
                      onClick={() => setPaymentType('paypal')}
                      className={`p-2.5 rounded-xl border text-xs font-bold text-center transition ${
                        paymentType === 'paypal' ? 'border-zinc-900 bg-zinc-900 text-white' : 'border-zinc-200 bg-zinc-50 text-zinc-700'
                      }`}
                    >
                      PayPal
                    </button>
                    <button
                      type="button"
                      onClick={() => setPaymentType('cod')}
                      className={`p-2.5 rounded-xl border text-xs font-bold text-center transition ${
                        paymentType === 'cod' ? 'border-zinc-900 bg-zinc-900 text-white' : 'border-zinc-200 bg-zinc-50 text-zinc-700'
                      }`}
                    >
                      Cash on Delivery
                    </button>
                  </div>

                  {paymentType === 'card' && (
                    <div className="space-y-3 bg-zinc-50 p-4 rounded-2xl border border-zinc-200">
                      <div>
                        <label className="block text-[11px] font-bold text-zinc-600 mb-1">Card Number</label>
                        <input
                          type="text"
                          value={cardNumber}
                          onChange={(e) => setCardNumber(e.target.value)}
                          className="w-full p-2.5 bg-white border border-zinc-300 rounded-xl text-xs font-mono"
                        />
                      </div>
                      <div className="grid grid-cols-2 gap-3">
                        <div>
                          <label className="block text-[11px] font-bold text-zinc-600 mb-1">Expiry Date</label>
                          <input
                            type="text"
                            value={cardExpiry}
                            onChange={(e) => setCardExpiry(e.target.value)}
                            className="w-full p-2.5 bg-white border border-zinc-300 rounded-xl text-xs font-mono"
                          />
                        </div>
                        <div>
                          <label className="block text-[11px] font-bold text-zinc-600 mb-1">CVC Code</label>
                          <input
                            type="password"
                            value={cardCvc}
                            onChange={(e) => setCardCvc(e.target.value)}
                            className="w-full p-2.5 bg-white border border-zinc-300 rounded-xl text-xs font-mono"
                          />
                        </div>
                      </div>
                    </div>
                  )}

                  {/* Summary Breakdown */}
                  <div className="bg-zinc-900 text-zinc-200 p-4 rounded-2xl text-xs space-y-1.5 font-light">
                    <div className="flex justify-between">
                      <span>Subtotal</span>
                      <span className="font-bold">${subtotal.toFixed(2)}</span>
                    </div>
                    {discount > 0 && (
                      <div className="flex justify-between text-amber-400">
                        <span>Discount</span>
                        <span>-${discount.toFixed(2)}</span>
                      </div>
                    )}
                    <div className="flex justify-between">
                      <span>Shipping</span>
                      <span>{shippingCost === 0 ? 'FREE' : `$${shippingCost.toFixed(2)}`}</span>
                    </div>
                    <div className="flex justify-between">
                      <span>Estimated Tax</span>
                      <span>${tax.toFixed(2)}</span>
                    </div>
                    <div className="pt-2 border-t border-zinc-800 flex justify-between text-base font-bold text-white font-serif">
                      <span>Total Due</span>
                      <span className="text-amber-400">${finalTotal.toFixed(2)}</span>
                    </div>
                  </div>

                  <div className="flex gap-3 pt-2">
                    <button
                      onClick={() => setStep(2)}
                      className="px-4 py-3 bg-zinc-100 text-zinc-700 font-bold text-xs rounded-xl"
                    >
                      Back
                    </button>
                    <button
                      onClick={handleSubmitOrder}
                      disabled={isSubmitting}
                      className="flex-1 py-3.5 bg-amber-500 hover:bg-amber-600 disabled:opacity-50 text-zinc-950 font-bold text-sm rounded-xl transition flex items-center justify-center gap-2 shadow-lg"
                    >
                      {isSubmitting ? 'Processing Order...' : `Pay $${finalTotal.toFixed(2)} & Complete Order`}
                    </button>
                  </div>
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
};
