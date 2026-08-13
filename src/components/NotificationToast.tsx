import React, { useEffect } from 'react';
import { Check, Heart, ShoppingBag, X } from 'lucide-react';

export interface ToastMessage {
  id: string;
  type: 'cart' | 'wishlist' | 'info';
  title: string;
  message: string;
}

interface NotificationToastProps {
  toasts: ToastMessage[];
  onDismiss: (id: string) => void;
}

export const NotificationToast: React.FC<NotificationToastProps> = ({ toasts, onDismiss }) => {
  return (
    <div className="fixed bottom-5 right-5 z-50 flex flex-col gap-2 max-w-sm w-full pointer-events-none">
      {toasts.map(toast => (
        <div
          key={toast.id}
          className="pointer-events-auto bg-zinc-900 text-white p-4 rounded-2xl shadow-2xl border border-zinc-800 flex items-start gap-3 animate-in slide-in-from-bottom-5 duration-300"
        >
          <div className="p-2 bg-amber-500/20 text-amber-400 rounded-xl mt-0.5">
            {toast.type === 'cart' ? <ShoppingBag className="w-4 h-4" /> : toast.type === 'wishlist' ? <Heart className="w-4 h-4 fill-amber-400" /> : <Check className="w-4 h-4" />}
          </div>
          <div className="flex-1 min-w-0 text-xs">
            <h4 className="font-bold text-white leading-tight">{toast.title}</h4>
            <p className="text-zinc-400 mt-0.5 font-light">{toast.message}</p>
          </div>
          <button
            onClick={() => onDismiss(toast.id)}
            className="text-zinc-500 hover:text-white p-1"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      ))}
    </div>
  );
};
