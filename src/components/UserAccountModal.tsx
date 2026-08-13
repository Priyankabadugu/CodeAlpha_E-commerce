import React, { useState, useEffect } from 'react';
import { X, Package, Heart, User as UserIcon, LogOut, ExternalLink, RefreshCw, Truck } from 'lucide-react';
import { User, Order, Product } from '../types';

interface UserAccountModalProps {
  isOpen: boolean;
  onClose: () => void;
  user: User;
  onLogout: () => void;
  wishlistProducts: Product[];
  onSelectProduct: (p: Product) => void;
}

export const UserAccountModal: React.FC<UserAccountModalProps> = ({
  isOpen,
  onClose,
  user,
  onLogout,
  wishlistProducts,
  onSelectProduct
}) => {
  if (!isOpen) return null;

  const [activeTab, setActiveTab] = useState<'orders' | 'wishlist' | 'profile'>('orders');
  const [orders, setOrders] = useState<Order[]>([]);
  const [loadingOrders, setLoadingOrders] = useState(false);

  useEffect(() => {
    if (user && user.token) {
      setLoadingOrders(true);
      fetch('/api/orders', {
        headers: { Authorization: `Bearer ${user.token}` }
      })
        .then(res => res.json())
        .then(data => {
          if (data.success && data.orders) {
            setOrders(data.orders);
          }
        })
        .catch(err => console.error('Failed to load user orders:', err))
        .finally(() => setLoadingOrders(false));
    }
  }, [user]);

  return (
    <div id="account-modal-backdrop" className="fixed inset-0 z-50 bg-black/70 backdrop-blur-xs flex items-center justify-center p-4 sm:p-6 overflow-y-auto animate-in fade-in duration-200">
      <div id="account-modal-container" className="bg-white rounded-3xl max-w-2xl w-full max-h-[90vh] overflow-y-auto shadow-2xl border border-zinc-200 relative my-auto">
        
        {/* Top User Card Header */}
        <div className="p-6 bg-zinc-900 text-white rounded-t-3xl flex items-center justify-between">
          <div className="flex items-center gap-4">
            <img
              src={user.avatar || 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=150&q=80'}
              alt={user.name}
              className="w-14 h-14 rounded-full border-2 border-amber-400 object-cover shadow-md"
              referrerPolicy="no-referrer"
            />
            <div>
              <h3 className="text-xl font-bold font-serif">{user.name}</h3>
              <p className="text-xs text-zinc-400 font-mono">{user.email}</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-2 text-zinc-400 hover:text-white rounded-full hover:bg-zinc-800 transition"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Tab Navigation */}
        <div className="flex border-b border-zinc-200 bg-zinc-50 px-6 font-semibold text-xs text-zinc-600">
          <button
            onClick={() => setActiveTab('orders')}
            className={`py-3.5 px-4 flex items-center gap-2 border-b-2 transition ${
              activeTab === 'orders' ? 'border-zinc-900 text-zinc-900 font-bold' : 'border-transparent hover:text-zinc-900'
            }`}
          >
            <Package className="w-4 h-4" />
            <span>My Orders ({orders.length})</span>
          </button>

          <button
            onClick={() => setActiveTab('wishlist')}
            className={`py-3.5 px-4 flex items-center gap-2 border-b-2 transition ${
              activeTab === 'wishlist' ? 'border-zinc-900 text-zinc-900 font-bold' : 'border-transparent hover:text-zinc-900'
            }`}
          >
            <Heart className="w-4 h-4 text-rose-500" />
            <span>Saved Wishlist ({wishlistProducts.length})</span>
          </button>

          <button
            onClick={() => setActiveTab('profile')}
            className={`py-3.5 px-4 flex items-center gap-2 border-b-2 transition ${
              activeTab === 'profile' ? 'border-zinc-900 text-zinc-900 font-bold' : 'border-transparent hover:text-zinc-900'
            }`}
          >
            <UserIcon className="w-4 h-4" />
            <span>Account Details</span>
          </button>
        </div>

        {/* Tab Contents */}
        <div className="p-6 space-y-4">
          {activeTab === 'orders' && (
            <div className="space-y-4">
              {loadingOrders ? (
                <p className="text-xs text-zinc-500 text-center py-8">Loading order history...</p>
              ) : orders.length === 0 ? (
                <div className="text-center py-12 space-y-2">
                  <Package className="w-10 h-10 text-zinc-300 mx-auto" />
                  <p className="text-sm font-bold text-zinc-800">No orders found</p>
                  <p className="text-xs text-zinc-500">Your future order receipts and tracking links will appear here.</p>
                </div>
              ) : (
                orders.map(order => (
                  <div key={order.id} className="bg-zinc-50 p-4 rounded-2xl border border-zinc-200 space-y-3">
                    <div className="flex flex-wrap items-center justify-between gap-2 text-xs border-b border-zinc-200 pb-2">
                      <div>
                        <span className="font-bold text-zinc-900">Order #{order.id}</span>
                        <span className="text-zinc-400 text-[11px] block">{new Date(order.createdAt).toLocaleDateString()}</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <span className="px-2.5 py-1 bg-amber-100 text-amber-900 font-bold text-[10px] rounded-full uppercase tracking-wider flex items-center gap-1">
                          <Truck className="w-3 h-3 text-amber-700" />
                          {order.status}
                        </span>
                        <span className="font-serif font-bold text-sm text-zinc-900">${order.total.toFixed(2)}</span>
                      </div>
                    </div>

                    <div className="space-y-1.5">
                      {order.items.map((it, idx) => (
                        <div key={idx} className="flex justify-between items-center text-xs">
                          <span className="text-zinc-700">{it.quantity}x {it.name}</span>
                          <span className="font-mono text-zinc-500">${(it.price * it.quantity).toFixed(2)}</span>
                        </div>
                      ))}
                    </div>

                    <div className="pt-2 text-[11px] text-zinc-500 flex justify-between items-center">
                      <span>Tracking: <strong className="font-mono text-zinc-800">{order.trackingNumber}</strong></span>
                      <span className="text-emerald-700 font-semibold">Est. Delivery: {order.estimatedDelivery}</span>
                    </div>
                  </div>
                ))
              )}
            </div>
          )}

          {activeTab === 'wishlist' && (
            <div>
              {wishlistProducts.length === 0 ? (
                <div className="text-center py-12 space-y-2">
                  <Heart className="w-10 h-10 text-rose-300 mx-auto" />
                  <p className="text-sm font-bold text-zinc-800">Your wishlist is empty</p>
                  <p className="text-xs text-zinc-500">Tap the heart icon on any product card to save it for later.</p>
                </div>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {wishlistProducts.map(p => (
                    <div
                      key={p.id}
                      onClick={() => {
                        onSelectProduct(p);
                        onClose();
                      }}
                      className="p-3 bg-zinc-50 rounded-2xl border border-zinc-200 flex items-center gap-3 cursor-pointer hover:border-zinc-900 transition"
                    >
                      <img src={p.image} alt={p.name} className="w-14 h-14 object-cover rounded-xl bg-white" referrerPolicy="no-referrer" />
                      <div className="overflow-hidden flex-1">
                        <p className="text-xs font-bold text-zinc-900 truncate">{p.name}</p>
                        <p className="text-xs font-serif font-bold text-zinc-800 mt-1">${p.price.toFixed(2)}</p>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {activeTab === 'profile' && (
            <div className="space-y-4 text-xs">
              <div className="bg-zinc-50 p-4 rounded-2xl border border-zinc-200 space-y-2">
                <p className="text-zinc-500">Full Name: <strong className="text-zinc-900 font-semibold">{user.name}</strong></p>
                <p className="text-zinc-500">Email: <strong className="text-zinc-900 font-semibold">{user.email}</strong></p>
                <p className="text-zinc-500">Membership: <strong className="text-amber-700 font-semibold">Lumina VIP Preferred</strong></p>
              </div>

              <button
                onClick={() => {
                  onLogout();
                  onClose();
                }}
                className="w-full py-3 bg-rose-50 hover:bg-rose-100 text-rose-700 font-bold text-xs rounded-xl transition flex items-center justify-center gap-2"
              >
                <LogOut className="w-4 h-4" />
                <span>Sign Out of Account</span>
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
