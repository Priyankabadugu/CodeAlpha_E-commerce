import React, { useState, useEffect } from 'react';
import { X, Star, ShoppingBag, Heart, ShieldCheck, Truck, RefreshCw, Check, Send, ThumbsUp } from 'lucide-react';
import { Product, Review } from '../types';

interface ProductDetailsModalProps {
  product: Product | null;
  onClose: () => void;
  onAddToCart: (product: Product, quantity: number, color?: string, size?: string) => void;
  onBuyNow: (product: Product, quantity: number, color?: string, size?: string) => void;
  isWishlisted: boolean;
  onToggleWishlist: (product: Product) => void;
  relatedProducts: Product[];
  onSelectProduct: (product: Product) => void;
}

export const ProductDetailsModal: React.FC<ProductDetailsModalProps> = ({
  product,
  onClose,
  onAddToCart,
  onBuyNow,
  isWishlisted,
  onToggleWishlist,
  relatedProducts,
  onSelectProduct
}) => {
  if (!product) return null;

  const [selectedImage, setSelectedImage] = useState<string>(product.image);
  const [selectedColor, setSelectedColor] = useState<string>(product.colors?.[0] || '');
  const [selectedSize, setSelectedSize] = useState<string>(product.sizes?.[0] || '');
  const [quantity, setQuantity] = useState<number>(1);
  const [reviews, setReviews] = useState<Review[]>([]);
  const [newReviewName, setNewReviewName] = useState('');
  const [newReviewRating, setNewReviewRating] = useState(5);
  const [newReviewComment, setNewReviewComment] = useState('');
  const [isSubmittingReview, setIsSubmittingReview] = useState(false);
  const [activeTab, setActiveTab] = useState<'overview' | 'reviews'>('overview');
  const [addedNotice, setAddedNotice] = useState(false);

  useEffect(() => {
    setSelectedImage(product.image);
    setSelectedColor(product.colors?.[0] || '');
    setSelectedSize(product.sizes?.[0] || '');
    setQuantity(1);

    // Fetch product details & reviews from Express backend
    fetch(`/api/products/${product.id}`)
      .then(res => res.json())
      .then(data => {
        if (data.success && data.reviews) {
          setReviews(data.reviews);
        }
      })
      .catch(err => console.error('Failed to load reviews:', err));
  }, [product]);

  const handleAddToCart = () => {
    onAddToCart(product, quantity, selectedColor, selectedSize);
    setAddedNotice(true);
    setTimeout(() => setAddedNotice(false), 2000);
  };

  const handleBuyNow = () => {
    onBuyNow(product, quantity, selectedColor, selectedSize);
  };

  const handleReviewSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newReviewComment.trim()) return;

    setIsSubmittingReview(true);
    try {
      const res = await fetch(`/api/products/${product.id}/reviews`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          userName: newReviewName || 'Verified Shopper',
          rating: newReviewRating,
          comment: newReviewComment
        })
      });
      const data = await res.json();
      if (data.success && data.review) {
        setReviews([data.review, ...reviews]);
        setNewReviewComment('');
        setNewReviewName('');
      }
    } catch (err) {
      console.error('Failed to post review:', err);
    } finally {
      setIsSubmittingReview(false);
    }
  };

  const galleryList = product.gallery && product.gallery.length > 0 ? product.gallery : [product.image];

  return (
    <div id="product-details-backdrop" className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4 sm:p-6 overflow-y-auto animate-in fade-in duration-200">
      <div id="product-details-container" className="bg-white rounded-3xl max-w-4xl w-full max-h-[92vh] overflow-y-auto shadow-2xl border border-zinc-200 my-auto relative">
        {/* Close Button */}
        <button
          id="close-product-details-btn"
          onClick={onClose}
          className="absolute top-4 right-4 z-20 p-2.5 bg-zinc-100 hover:bg-zinc-200 text-zinc-700 rounded-full transition shadow-xs"
          aria-label="Close details"
        >
          <X className="w-5 h-5" />
        </button>

        <div className="p-6 sm:p-8 grid grid-cols-1 md:grid-cols-12 gap-8">
          {/* Left Column - Gallery */}
          <div className="md:col-span-6 space-y-4">
            <div className="aspect-square bg-zinc-100 rounded-2xl overflow-hidden border border-zinc-200 relative">
              <img
                src={selectedImage}
                alt={product.name}
                className="w-full h-full object-cover"
                referrerPolicy="no-referrer"
              />
              <button
                onClick={() => onToggleWishlist(product)}
                className={`absolute top-3 right-3 p-2.5 rounded-full shadow-md z-10 transition ${
                  isWishlisted ? 'bg-rose-500 text-white' : 'bg-white text-zinc-700 hover:text-rose-500'
                }`}
              >
                <Heart className={`w-5 h-5 ${isWishlisted ? 'fill-white' : ''}`} />
              </button>
            </div>

            {/* Thumbnail selector */}
            {galleryList.length > 1 && (
              <div className="flex items-center gap-3 overflow-x-auto pb-1">
                {galleryList.map((imgUrl, idx) => (
                  <button
                    key={idx}
                    onClick={() => setSelectedImage(imgUrl)}
                    className={`w-16 h-16 rounded-xl overflow-hidden border-2 transition flex-shrink-0 ${
                      selectedImage === imgUrl ? 'border-zinc-900 ring-2 ring-zinc-900/10' : 'border-zinc-200 opacity-70 hover:opacity-100'
                    }`}
                  >
                    <img src={imgUrl} alt="" className="w-full h-full object-cover" referrerPolicy="no-referrer" />
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Right Column - Product Meta & Actions */}
          <div className="md:col-span-6 flex flex-col justify-between space-y-6">
            <div>
              <div className="flex items-center justify-between gap-2 mb-2">
                <span className="text-xs uppercase tracking-wider font-bold text-amber-700 bg-amber-50 px-2.5 py-1 rounded-md">
                  {product.category}
                </span>
                <span className="text-xs font-semibold text-emerald-700 bg-emerald-50 px-2.5 py-1 rounded-md flex items-center gap-1">
                  <Check className="w-3.5 h-3.5" />
                  In Stock ({product.stock})
                </span>
              </div>

              <h2 className="text-2xl sm:text-3xl font-bold font-serif text-zinc-900 leading-tight">
                {product.name}
              </h2>

              {/* Rating */}
              <div className="flex items-center gap-2 mt-2">
                <div className="flex items-center text-amber-400">
                  {[...Array(5)].map((_, i) => (
                    <Star
                      key={i}
                      className={`w-4 h-4 ${i < Math.floor(product.rating) ? 'fill-amber-400' : 'text-zinc-200'}`}
                    />
                  ))}
                </div>
                <span className="text-sm font-bold text-zinc-800">{product.rating}</span>
                <span className="text-zinc-400 text-xs">• {reviews.length || product.reviewCount} Reviews</span>
              </div>

              {/* Price */}
              <div className="mt-4 flex items-baseline gap-3">
                <span className="text-3xl font-bold font-serif text-zinc-900">
                  ${product.price.toFixed(2)}
                </span>
                {product.originalPrice && (
                  <span className="text-lg text-zinc-400 line-through">
                    ${product.originalPrice.toFixed(2)}
                  </span>
                )}
              </div>

              <p className="mt-3 text-sm text-zinc-600 leading-relaxed font-light">
                {product.description}
              </p>
            </div>

            {/* Variants */}
            <div className="space-y-4 pt-2 border-t border-zinc-100">
              {/* Color options */}
              {product.colors && product.colors.length > 0 && (
                <div>
                  <label className="block text-xs font-bold text-zinc-700 uppercase tracking-wide mb-2">
                    Color: <span className="text-zinc-900 font-normal">{selectedColor}</span>
                  </label>
                  <div className="flex flex-wrap gap-2">
                    {product.colors.map(color => (
                      <button
                        key={color}
                        onClick={() => setSelectedColor(color)}
                        className={`px-3 py-1.5 rounded-lg text-xs font-medium border transition ${
                          selectedColor === color
                            ? 'border-zinc-900 bg-zinc-900 text-white shadow-xs'
                            : 'border-zinc-200 text-zinc-700 hover:border-zinc-400'
                        }`}
                      >
                        {color}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {/* Size options */}
              {product.sizes && product.sizes.length > 0 && (
                <div>
                  <label className="block text-xs font-bold text-zinc-700 uppercase tracking-wide mb-2">
                    Size: <span className="text-zinc-900 font-normal">{selectedSize}</span>
                  </label>
                  <div className="flex flex-wrap gap-2">
                    {product.sizes.map(size => (
                      <button
                        key={size}
                        onClick={() => setSelectedSize(size)}
                        className={`px-3 py-1.5 rounded-lg text-xs font-medium border transition ${
                          selectedSize === size
                            ? 'border-zinc-900 bg-zinc-900 text-white shadow-xs'
                            : 'border-zinc-200 text-zinc-700 hover:border-zinc-400'
                        }`}
                      >
                        {size}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {/* Quantity Picker & Action Buttons */}
              <div className="pt-2 flex flex-col sm:flex-row gap-3 items-stretch">
                <div className="flex items-center border border-zinc-300 rounded-xl bg-zinc-50 px-2">
                  <button
                    onClick={() => setQuantity(Math.max(1, quantity - 1))}
                    className="p-2 text-zinc-600 hover:text-zinc-900 text-lg font-bold"
                  >
                    -
                  </button>
                  <span className="px-4 text-sm font-bold text-zinc-900 min-w-[2rem] text-center">
                    {quantity}
                  </span>
                  <button
                    onClick={() => setQuantity(quantity + 1)}
                    className="p-2 text-zinc-600 hover:text-zinc-900 text-lg font-bold"
                  >
                    +
                  </button>
                </div>

                <button
                  id="modal-add-to-cart-btn"
                  onClick={handleAddToCart}
                  className={`flex-1 py-3.5 px-6 rounded-xl font-bold text-sm flex items-center justify-center gap-2 transition shadow-md ${
                    addedNotice ? 'bg-emerald-600 text-white' : 'bg-zinc-900 hover:bg-zinc-800 text-white'
                  }`}
                >
                  {addedNotice ? (
                    <>
                      <Check className="w-5 h-5" />
                      <span>Added to Cart!</span>
                    </>
                  ) : (
                    <>
                      <ShoppingBag className="w-5 h-5" />
                      <span>Add to Cart</span>
                    </>
                  )}
                </button>

                <button
                  id="modal-buy-now-btn"
                  onClick={handleBuyNow}
                  className="py-3.5 px-6 rounded-xl font-bold text-sm bg-amber-500 hover:bg-amber-600 text-zinc-950 transition shadow-md"
                >
                  Buy Now
                </button>
              </div>
            </div>

            {/* Value Props */}
            <div className="grid grid-cols-3 gap-2 py-3 border-t border-zinc-100 text-[11px] text-zinc-500">
              <div className="flex items-center gap-1.5">
                <Truck className="w-4 h-4 text-amber-600" />
                <span>Fast Shipping</span>
              </div>
              <div className="flex items-center gap-1.5">
                <ShieldCheck className="w-4 h-4 text-amber-600" />
                <span>2-Year Warranty</span>
              </div>
              <div className="flex items-center gap-1.5">
                <RefreshCw className="w-4 h-4 text-amber-600" />
                <span>Easy Returns</span>
              </div>
            </div>
          </div>
        </div>

        {/* Tabs: Specifications & Customer Reviews */}
        <div className="border-t border-zinc-200 px-6 sm:px-8 py-6 bg-zinc-50/50">
          <div className="flex items-center gap-6 border-b border-zinc-200 pb-3 mb-6">
            <button
              onClick={() => setActiveTab('overview')}
              className={`text-sm font-bold pb-2 transition relative ${
                activeTab === 'overview' ? 'text-zinc-900 border-b-2 border-zinc-900' : 'text-zinc-400 hover:text-zinc-600'
              }`}
            >
              Key Features
            </button>
            <button
              onClick={() => setActiveTab('reviews')}
              className={`text-sm font-bold pb-2 transition relative ${
                activeTab === 'reviews' ? 'text-zinc-900 border-b-2 border-zinc-900' : 'text-zinc-400 hover:text-zinc-600'
              }`}
            >
              Reviews ({reviews.length})
            </button>
          </div>

          {activeTab === 'overview' ? (
            <div className="space-y-3">
              <ul className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs text-zinc-700">
                {product.features?.map((feat, i) => (
                  <li key={i} className="flex items-start gap-2 bg-white p-2.5 rounded-lg border border-zinc-200">
                    <Check className="w-4 h-4 text-emerald-600 mt-0.5 flex-shrink-0" />
                    <span>{feat}</span>
                  </li>
                ))}
              </ul>
            </div>
          ) : (
            <div className="space-y-6">
              {/* Write Review Form */}
              <form onSubmit={handleReviewSubmit} className="bg-white p-4 rounded-xl border border-zinc-200 space-y-3">
                <p className="text-xs font-bold uppercase tracking-wider text-zinc-800">Leave a Product Review</p>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <input
                    type="text"
                    placeholder="Your Name (Optional)"
                    value={newReviewName}
                    onChange={(e) => setNewReviewName(e.target.value)}
                    className="p-2.5 text-xs bg-zinc-50 border border-zinc-200 rounded-lg text-zinc-900"
                  />
                  <div className="flex items-center gap-2">
                    <span className="text-xs text-zinc-600">Rating:</span>
                    <select
                      value={newReviewRating}
                      onChange={(e) => setNewReviewRating(Number(e.target.value))}
                      className="p-2 text-xs bg-zinc-50 border border-zinc-200 rounded-lg font-bold"
                    >
                      <option value={5}>5 Stars (Excellent)</option>
                      <option value={4}>4 Stars (Good)</option>
                      <option value={3}>3 Stars (Average)</option>
                      <option value={2}>2 Stars (Poor)</option>
                      <option value={1}>1 Star (Terrible)</option>
                    </select>
                  </div>
                </div>
                <textarea
                  placeholder="Share details about durability, feel, or performance..."
                  value={newReviewComment}
                  onChange={(e) => setNewReviewComment(e.target.value)}
                  className="w-full p-2.5 text-xs bg-zinc-50 border border-zinc-200 rounded-lg text-zinc-900 h-20"
                />
                <button
                  type="submit"
                  disabled={isSubmittingReview || !newReviewComment.trim()}
                  className="px-4 py-2 bg-zinc-900 hover:bg-zinc-800 disabled:opacity-50 text-white text-xs font-bold rounded-lg flex items-center gap-2"
                >
                  <Send className="w-3.5 h-3.5" />
                  <span>Submit Review</span>
                </button>
              </form>

              {/* List Reviews */}
              <div className="space-y-3 max-h-64 overflow-y-auto">
                {reviews.map(rev => (
                  <div key={rev.id} className="bg-white p-3.5 rounded-xl border border-zinc-200 text-xs space-y-1.5">
                    <div className="flex items-center justify-between">
                      <span className="font-bold text-zinc-900">{rev.userName}</span>
                      <span className="text-zinc-400 text-[10px]">{rev.createdAt}</span>
                    </div>
                    <div className="flex items-center text-amber-400">
                      {[...Array(5)].map((_, i) => (
                        <Star key={i} className={`w-3 h-3 ${i < rev.rating ? 'fill-amber-400' : 'text-zinc-200'}`} />
                      ))}
                    </div>
                    <p className="text-zinc-600 leading-relaxed font-light">{rev.comment}</p>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Related Products Bar */}
          {relatedProducts.length > 0 && (
            <div className="mt-8 pt-6 border-t border-zinc-200">
              <p className="text-xs font-bold uppercase tracking-wider text-zinc-500 mb-4">You Might Also Like</p>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                {relatedProducts.map(rel => (
                  <div
                    key={rel.id}
                    onClick={() => onSelectProduct(rel)}
                    className="p-2 bg-white rounded-xl border border-zinc-200 hover:border-zinc-900 cursor-pointer transition flex items-center gap-2 group"
                  >
                    <img src={rel.image} alt={rel.name} className="w-12 h-12 object-cover rounded-lg" referrerPolicy="no-referrer" />
                    <div className="overflow-hidden">
                      <p className="text-xs font-bold text-zinc-900 truncate group-hover:text-amber-700">{rel.name}</p>
                      <p className="text-xs font-serif font-bold text-zinc-700">${rel.price.toFixed(2)}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
