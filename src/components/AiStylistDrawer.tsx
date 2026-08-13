import React, { useState } from 'react';
import { X, Sparkles, Send, ShoppingBag, ArrowRight } from 'lucide-react';
import { Product } from '../types';

interface AiStylistDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  products: Product[];
  onAddToCart: (p: Product) => void;
  onSelectProduct: (p: Product) => void;
}

interface Message {
  sender: 'ai' | 'user';
  text: string;
  recommendedProducts?: Product[];
}

export const AiStylistDrawer: React.FC<AiStylistDrawerProps> = ({
  isOpen,
  onClose,
  products,
  onAddToCart,
  onSelectProduct
}) => {
  if (!isOpen) return null;

  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [messages, setMessages] = useState<Message[]>([
    {
      sender: 'ai',
      text: "Hello! I am Lumina's AI Shopping Assistant & Stylist. How can I help you today? I can recommend luxury gifts, match outfits, or answer questions about materials and specs!"
    }
  ]);

  const handleSend = async (userText?: string) => {
    const textToSend = userText || input;
    if (!textToSend.trim()) return;

    const userMsg: Message = { sender: 'user', text: textToSend };
    setMessages(prev => [...prev, userMsg]);
    setInput('');
    setLoading(true);

    try {
      const res = await fetch('/api/ai/stylist', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ message: textToSend })
      });
      const data = await res.json();

      // Find matching products in catalog to render recommendation cards
      const matchedProds = products.filter(p => 
        textToSend.toLowerCase().includes(p.category) ||
        data.reply.toLowerCase().includes(p.name.toLowerCase()) ||
        data.reply.toLowerCase().includes(p.id.toLowerCase())
      ).slice(0, 2);

      const aiMsg: Message = {
        sender: 'ai',
        text: data.reply,
        recommendedProducts: matchedProds.length > 0 ? matchedProds : undefined
      };

      setMessages(prev => [...prev, aiMsg]);
    } catch (err) {
      setMessages(prev => [
        ...prev,
        {
          sender: 'ai',
          text: "I recommend exploring our SoundSphere Studio Headphones ($249) or Italian Cognac Leather Tote ($280) for elevated living!"
        }
      ]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div id="ai-stylist-drawer-backdrop" className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex justify-end animate-in fade-in duration-200">
      <div id="ai-stylist-drawer-panel" className="bg-white w-full max-w-md h-full flex flex-col justify-between shadow-2xl relative animate-in slide-in-from-right duration-300">
        
        {/* Header */}
        <div className="p-5 border-b border-zinc-200 flex items-center justify-between bg-zinc-900 text-white">
          <div className="flex items-center gap-2">
            <Sparkles className="w-5 h-5 text-amber-400 animate-pulse" />
            <div>
              <h2 className="text-base font-bold font-serif">AI Personal Stylist</h2>
              <p className="text-[10px] text-zinc-400 font-light">Powered by Gemini AI • Real-Time Catalog Match</p>
            </div>
          </div>
          <button
            id="close-ai-stylist-drawer-btn"
            onClick={onClose}
            className="p-2 text-zinc-400 hover:text-white hover:bg-zinc-800 rounded-full transition"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Quick Suggestion Chips */}
        <div className="bg-zinc-50 p-3 border-b border-zinc-200 flex gap-2 overflow-x-auto text-[11px] font-semibold text-zinc-700">
          <button
            onClick={() => handleSend("Gift ideas under $100")}
            className="px-3 py-1.5 bg-white border border-zinc-200 hover:border-zinc-900 rounded-full whitespace-nowrap transition"
          >
            🎁 Gifts under $100
          </button>
          <button
            onClick={() => handleSend("Best noise cancelling headphones")}
            className="px-3 py-1.5 bg-white border border-zinc-200 hover:border-zinc-900 rounded-full whitespace-nowrap transition"
          >
            🎧 Best Headphones
          </button>
          <button
            onClick={() => handleSend("Recommend organic cotton hoodie sizes")}
            className="px-3 py-1.5 bg-white border border-zinc-200 hover:border-zinc-900 rounded-full whitespace-nowrap transition"
          >
            👕 Hoodie Sizing
          </button>
        </div>

        {/* Chat History */}
        <div className="flex-1 overflow-y-auto p-4 space-y-4">
          {messages.map((m, idx) => (
            <div
              key={idx}
              className={`flex flex-col ${m.sender === 'user' ? 'items-end' : 'items-start'}`}
            >
              <div
                className={`max-w-[85%] p-3.5 rounded-2xl text-xs leading-relaxed ${
                  m.sender === 'user'
                    ? 'bg-zinc-900 text-white rounded-br-none'
                    : 'bg-zinc-100 text-zinc-800 border border-zinc-200/80 rounded-bl-none font-light'
                }`}
              >
                {m.text}
              </div>

              {/* Product Cards if AI suggested items */}
              {m.recommendedProducts && m.recommendedProducts.length > 0 && (
                <div className="mt-2 space-y-2 max-w-[85%] w-full">
                  {m.recommendedProducts.map(p => (
                    <div
                      key={p.id}
                      className="p-2.5 bg-amber-50/60 border border-amber-200 rounded-xl flex items-center gap-3"
                    >
                      <img src={p.image} alt={p.name} className="w-12 h-12 object-cover rounded-lg bg-white" referrerPolicy="no-referrer" />
                      <div className="flex-1 min-w-0">
                        <p className="text-xs font-bold text-zinc-900 truncate">{p.name}</p>
                        <p className="text-xs font-serif font-bold text-zinc-800">${p.price.toFixed(2)}</p>
                      </div>
                      <button
                        onClick={() => onAddToCart(p)}
                        className="px-2.5 py-1.5 bg-zinc-900 hover:bg-zinc-800 text-white text-[10px] font-bold rounded-lg"
                      >
                        Add
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          ))}

          {loading && (
            <div className="flex items-center gap-2 text-xs text-zinc-400 font-light">
              <Sparkles className="w-4 h-4 text-amber-500 animate-spin" />
              <span>AI Stylist is thinking...</span>
            </div>
          )}
        </div>

        {/* Input Bar */}
        <div className="p-4 border-t border-zinc-200 bg-white">
          <form
            onSubmit={(e) => {
              e.preventDefault();
              handleSend();
            }}
            className="flex items-center gap-2"
          >
            <input
              type="text"
              placeholder="Ask about styles, gifts, features..."
              value={input}
              onChange={(e) => setInput(e.target.value)}
              className="flex-1 py-2.5 px-3.5 bg-zinc-100 border border-zinc-200 rounded-xl text-xs text-zinc-900 focus:outline-none focus:border-zinc-900"
            />
            <button
              type="submit"
              disabled={loading || !input.trim()}
              className="p-2.5 bg-zinc-900 hover:bg-zinc-800 disabled:opacity-50 text-white rounded-xl transition"
            >
              <Send className="w-4 h-4" />
            </button>
          </form>
        </div>
      </div>
    </div>
  );
};
