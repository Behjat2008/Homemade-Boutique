import {Heart, MessageCircle, Minus, Plus, Star, X} from 'lucide-react';
import {useEffect, useState, type FormEvent} from 'react';
import {useAuth} from '../context/AuthContext';
import {useStore} from '../context/StoreContext';
import {apiRequest} from '../lib/api';
import {getProductWhatsAppUrl} from '../lib/whatsapp';
import type {Product, Review} from '../types';
import {ProductArtwork} from './ProductArtwork';

export function ProductModal() {
  const {user} = useAuth();
  const {
    selectedProduct,
    setSelectedProduct,
    selectedSizes,
    selectSize,
    wishlist,
    toggleWishlist,
    addToCart,
    notify,
    refreshProducts,
    siteSettings,
  } = useStore();

  const [qty, setQty] = useState(1);
  const [selectedColor, setSelectedColor] = useState('');
  const [reviews, setReviews] = useState<Review[]>([]);
  const [revAuthor, setRevAuthor] = useState('');
  const [revCity, setRevCity] = useState('Karachi');
  const [revRating, setRevRating] = useState(5);
  const [revText, setRevText] = useState('');
  const [submittingRev, setSubmittingRev] = useState(false);

  useEffect(() => {
    if (!selectedProduct) return;
    setQty(1);
    setSelectedColor(selectedProduct.colors[0] || '');
    setRevAuthor(user?.name || '');
    setRevCity(user?.city || 'Karachi');
    apiRequest<{product: Product; reviews: Review[]}>(
      `/api/products/${selectedProduct.id}`,
    )
      .then((res) => setReviews(res.reviews))
      .catch(() => setReviews([]));
  }, [selectedProduct, user]);

  if (!selectedProduct) return null;

  const activeSize =
    selectedSizes[selectedProduct.id] || selectedProduct.sizes[0] || '2Y';
  const isWishlisted = wishlist.includes(selectedProduct.id);

  const handleReviewSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!revText.trim()) return;
    setSubmittingRev(true);
    try {
      const res = await apiRequest<{review: Review; product: Product}>(
        `/api/products/${selectedProduct.id}/reviews`,
        {
          method: 'POST',
          body: JSON.stringify({
            author: revAuthor.trim() || 'Verified Parent',
            city: revCity.trim() || 'Karachi',
            rating: revRating,
            text: revText.trim(),
          }),
        },
      );
      setReviews((prev) => [res.review, ...prev]);
      setSelectedProduct(res.product);
      setRevText('');
      await refreshProducts();
      notify('Thank you! Your review has been posted.', 'success');
    } catch (err) {
      notify(err instanceof Error ? err.message : 'Failed to post review.', 'error');
    } finally {
      setSubmittingRev(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-[#261717]/55 backdrop-blur-xs flex items-center justify-center p-4"
      onClick={() => setSelectedProduct(null)}
    >
      <div
        className="bg-[#FDF9F6] rounded-2xl max-w-4xl w-full max-h-[90vh] overflow-y-auto border border-[#EADBD3] shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="sticky top-0 z-10 flex items-center justify-between px-6 py-4 bg-[#FDF9F6]/95 backdrop-blur-sm border-b border-[#EADBD3]">
          <span className="text-xs font-semibold uppercase tracking-[0.12em] text-[#A82E58]">
            Product Details
          </span>
          <button
            type="button"
            onClick={() => setSelectedProduct(null)}
            aria-label="Close modal"
            className="w-8 h-8 rounded-full border border-[#E5D3CB] bg-white flex items-center justify-center text-[#5E4747] hover:text-[#261717] cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-6 grid md:grid-cols-2 gap-8">
          {/* Left Gallery */}
          <div>
            <div className="aspect-[4/3] rounded-xl overflow-hidden border border-[#EADBD3]">
              <ProductArtwork
                imageUrl={selectedProduct.imageUrl}
                name={selectedProduct.name}
                cat={selectedProduct.cat}
                bg={selectedProduct.bg}
              />
            </div>

            {/* Delivery & Care Info */}
            <div className="mt-5 p-4 rounded-xl bg-white border border-[#EADBD3] text-xs text-[#5E4747] space-y-1.5 leading-relaxed">
              <div className="font-semibold text-[#261717]">
                Delivery & Fabric Care
              </div>
              <p>Karachi: 1-3 working days · Rest of Pakistan: 5-7 working days</p>
              <p>Free shipping on Karachi orders Rs 2,000+</p>
              <p>100% pure cotton — gentle cold wash recommended</p>
            </div>
          </div>

          {/* Right Purchase Module */}
          <div className="flex flex-col">
            <div className="text-xs text-[#6B5454]">
              {selectedProduct.cat.toUpperCase()}
              {selectedProduct.badge ? ` · ${selectedProduct.badge}` : ''}
            </div>
            <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#261717] mt-1">
              {selectedProduct.name}
            </h2>

            <div className="mt-2 flex items-center gap-2 text-xs text-[#6B5454] tabular-nums">
              <Star className="w-4 h-4 text-[#D48A1D] fill-[#D48A1D]" />
              <span className="font-semibold text-[#261717]">
                {selectedProduct.rating.toFixed(1)}
              </span>
              <span>({selectedProduct.reviews} reviews)</span>
            </div>

            <div className="mt-4 flex items-baseline gap-3 tabular-nums">
              <span className="font-display text-3xl font-bold text-[#A82E58]">
                Rs {selectedProduct.price.toLocaleString()}
              </span>
              {selectedProduct.old && (
                <span className="text-base text-[#8D7676] line-through">
                  Rs {selectedProduct.old.toLocaleString()}
                </span>
              )}
            </div>

            <p className="mt-4 text-sm text-[#5E4747] leading-relaxed">
              {selectedProduct.desc}
            </p>

            {/* Size */}
            <div className="mt-5">
              <div className="text-xs font-semibold uppercase tracking-wide text-[#261717] mb-2">
                Select Age / Size
              </div>
              <div className="flex flex-wrap gap-2">
                {selectedProduct.sizes.map((sz) => (
                  <button
                    key={sz}
                    type="button"
                    onClick={() => selectSize(selectedProduct.id, sz)}
                    className={`px-3.5 py-2 rounded-lg text-xs font-semibold border transition-colors cursor-pointer ${
                      activeSize === sz
                        ? 'border-[#A82E58] bg-[#FFF0F5] text-[#A82E58]'
                        : 'border-[#DFCFC7] bg-white text-[#5E4747]'
                    }`}
                  >
                    {sz}
                  </button>
                ))}
              </div>
            </div>

            {/* Colors */}
            <div className="mt-4">
              <div className="text-xs font-semibold uppercase tracking-wide text-[#261717] mb-2">
                Shade Option
              </div>
              <div className="flex items-center gap-2.5">
                {selectedProduct.colors.map((clr) => (
                  <button
                    key={clr}
                    type="button"
                    aria-label={`Select color ${clr}`}
                    onClick={() => setSelectedColor(clr)}
                    style={{backgroundColor: clr}}
                    className={`w-7 h-7 rounded-full border-2 transition-transform cursor-pointer ${
                      selectedColor === clr
                        ? 'border-[#261717] scale-110'
                        : 'border-[#DFCFC7]'
                    }`}
                  />
                ))}
              </div>
            </div>

            {/* Quantity */}
            <div className="mt-5 flex items-center gap-4">
              <div className="inline-flex items-center border border-[#DFCFC7] rounded-lg bg-white">
                <button
                  type="button"
                  onClick={() => setQty((q) => Math.max(1, q - 1))}
                  className="p-2.5 text-[#5E4747] hover:text-[#261717] cursor-pointer"
                >
                  <Minus className="w-4 h-4" />
                </button>
                <span className="px-3 text-sm font-semibold tabular-nums">
                  {qty}
                </span>
                <button
                  type="button"
                  onClick={() =>
                    setQty((q) => Math.min(Math.max(1, selectedProduct.stock), q + 1))
                  }
                  className="p-2.5 text-[#5E4747] hover:text-[#261717] cursor-pointer"
                >
                  <Plus className="w-4 h-4" />
                </button>
              </div>
              <span className="text-xs text-[#6B5454] tabular-nums">
                {selectedProduct.stock} pieces ready
              </span>
            </div>

            {/* Primary CTAs */}
            <div className="mt-6 space-y-2.5">
              <button
                type="button"
                disabled={selectedProduct.stock <= 0}
                onClick={() => {
                  addToCart(selectedProduct, activeSize, qty, selectedColor);
                  setSelectedProduct(null);
                }}
                className="w-full py-3.5 px-5 rounded-lg bg-[#A82E58] text-white text-sm font-semibold hover:bg-[#8E2449] disabled:opacity-50 transition-colors cursor-pointer"
              >
                {selectedProduct.stock > 0
                  ? `Add to Bag — Rs ${(selectedProduct.price * qty).toLocaleString()}`
                  : 'Currently Out of Stock'}
              </button>

              <div className="grid grid-cols-2 gap-2.5">
                <a
                  href={getProductWhatsAppUrl(
                    selectedProduct.name,
                    activeSize,
                    selectedProduct.price,
                    siteSettings.whatsappNumber,
                  )}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center justify-center gap-2 py-3 px-4 rounded-lg bg-[#EDF7F2] text-[#1B6B46] text-xs font-semibold hover:bg-[#DCF1E6] transition-colors"
                >
                  <MessageCircle className="w-4 h-4" />
                  WhatsApp Buy
                </a>
                <button
                  type="button"
                  onClick={() => void toggleWishlist(selectedProduct.id)}
                  className="inline-flex items-center justify-center gap-2 py-3 px-4 rounded-lg border border-[#DFCFC7] bg-white text-[#261717] text-xs font-semibold hover:border-[#A82E58] cursor-pointer"
                >
                  <Heart
                    className="w-4 h-4 text-[#A82E58]"
                    fill={isWishlisted ? '#A82E58' : 'none'}
                  />
                  {isWishlisted ? 'Saved' : 'Save Wishlist'}
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Customer Reviews Section */}
        <div className="px-6 pb-8 pt-6 border-t border-[#EADBD3] grid md:grid-cols-2 gap-8">
          <div>
            <h3 className="font-display text-lg font-bold text-[#261717] mb-3">
              Verified Reviews ({reviews.length})
            </h3>
            {reviews.length === 0 ? (
              <p className="text-sm text-[#6B5454]">
                No written reviews for this dress yet. Share your experience!
              </p>
            ) : (
              <div className="space-y-3 max-h-60 overflow-y-auto pr-1">
                {reviews.map((rev) => (
                  <div
                    key={rev.id}
                    className="p-3.5 rounded-xl bg-white border border-[#EADBD3]"
                  >
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-semibold text-[#261717]">
                        {rev.author} · {rev.city}
                      </span>
                      <span className="text-[#D48A1D] tabular-nums">
                        {'★'.repeat(rev.rating)}
                      </span>
                    </div>
                    <p className="mt-1.5 text-xs text-[#5E4747] leading-relaxed">
                      {rev.text}
                    </p>
                  </div>
                ))}
              </div>
            )}
          </div>

          <form onSubmit={handleReviewSubmit} className="space-y-3">
            <h3 className="font-display text-lg font-bold text-[#261717]">
              Add Your Review
            </h3>
            <div className="grid grid-cols-2 gap-2.5">
              <input
                type="text"
                value={revAuthor}
                onChange={(e) => setRevAuthor(e.target.value)}
                placeholder="Your Name"
                className="px-3 py-2 rounded-lg border border-[#DFCFC7] bg-white text-xs"
              />
              <input
                type="text"
                value={revCity}
                onChange={(e) => setRevCity(e.target.value)}
                placeholder="City"
                className="px-3 py-2 rounded-lg border border-[#DFCFC7] bg-white text-xs"
              />
            </div>
            <div className="flex items-center gap-2 text-xs text-[#5E4747]">
              <span>Rating:</span>
              {[1, 2, 3, 4, 5].map((r) => (
                <button
                  key={r}
                  type="button"
                  onClick={() => setRevRating(r)}
                  className={`px-2 py-1 rounded border cursor-pointer ${
                    revRating >= r
                      ? 'border-[#D48A1D] bg-[#FFF8EB] text-[#B86A00]'
                      : 'border-[#DFCFC7] bg-white text-[#8D7676]'
                  }`}
                >
                  {r}★
                </button>
              ))}
            </div>
            <textarea
              value={revText}
              onChange={(e) => setRevText(e.target.value)}
              placeholder="Write about fabric softness, stitching, and fit..."
              rows={2}
              required
              className="w-full px-3 py-2 rounded-lg border border-[#DFCFC7] bg-white text-xs"
            />
            <button
              type="submit"
              disabled={submittingRev}
              className="px-4 py-2 rounded-lg bg-[#261717] text-white text-xs font-semibold hover:bg-[#3B2525] disabled:opacity-50 cursor-pointer"
            >
              {submittingRev ? 'Posting...' : 'Post Review'}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
