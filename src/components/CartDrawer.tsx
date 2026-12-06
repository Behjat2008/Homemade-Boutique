import {MessageCircle, Minus, Plus, ShoppingBag, Trash2, X} from 'lucide-react';
import {useStore} from '../context/StoreContext';
import {getCartWhatsAppUrl} from '../lib/whatsapp';
import {ProductArtwork} from './ProductArtwork';

export function CartDrawer() {
  const {
    cart,
    cartOpen,
    setCartOpen,
    changeCartQty,
    removeFromCart,
    setCheckoutOpen,
    siteSettings,
  } = useStore();

  if (!cartOpen) return null;

  const subtotal = cart.reduce((sum, i) => sum + i.price * i.qty, 0);
  const shipping = subtotal >= 2000 || subtotal === 0 ? 0 : 200;
  const total = subtotal + shipping;
  const progress = Math.min(100, Math.round((subtotal / 2000) * 100));

  return (
    <div
      className="fixed inset-0 z-50 bg-[#261717]/45 backdrop-blur-xs flex justify-end"
      onClick={() => setCartOpen(false)}
    >
      <aside
        role="dialog"
        aria-label="Shopping Bag"
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-md bg-[#FDF9F6] h-full flex flex-col border-l border-[#EADBD3] shadow-2xl"
      >
        <div className="px-6 py-4 bg-white border-b border-[#EADBD3] flex items-center justify-between">
          <div className="flex items-center gap-2">
            <ShoppingBag className="w-5 h-5 text-[#A82E58]" />
            <h2 className="font-display text-lg font-bold text-[#261717]">
              Your Shopping Bag
            </h2>
          </div>
          <button
            type="button"
            onClick={() => setCartOpen(false)}
            aria-label="Close bag"
            className="w-8 h-8 rounded-full border border-[#E5D3CB] flex items-center justify-center text-[#5E4747] hover:text-[#261717] cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Cart Items */}
        <div className="flex-1 overflow-y-auto px-6 py-4">
          {cart.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center text-center py-12">
              <ShoppingBag className="w-10 h-10 text-[#C5A79C] mb-3" />
              <p className="font-display text-lg font-bold text-[#261717]">
                Aapka bag khali hai
              </p>
              <p className="text-sm text-[#6B5454] mt-1 max-w-xs">
                Browse handmade cotton frocks, jhablay, and festive sets to add
                items here.
              </p>
              <button
                type="button"
                onClick={() => {
                  setCartOpen(false);
                  document.getElementById('shop')?.scrollIntoView({behavior: 'smooth'});
                }}
                className="mt-5 px-5 py-2.5 rounded-lg bg-[#A82E58] text-white text-xs font-semibold cursor-pointer"
              >
                Explore Collection
              </button>
            </div>
          ) : (
            <div className="divide-y divide-[#EADBD3]">
              {cart.map((item) => (
                <div key={item.key} className="py-4 flex gap-3.5">
                  <div className="w-18 h-18 rounded-lg overflow-hidden border border-[#EADBD3] shrink-0">
                    <ProductArtwork
                      imageUrl={item.imageUrl}
                      name={item.name}
                      cat="frock"
                      bg={item.bg}
                    />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-start justify-between gap-2">
                      <h3 className="text-sm font-semibold text-[#261717] truncate">
                        {item.name}
                      </h3>
                      <span className="text-sm font-bold text-[#261717] tabular-nums shrink-0">
                        Rs {(item.price * item.qty).toLocaleString()}
                      </span>
                    </div>
                    <p className="text-xs text-[#6B5454] mt-0.5">
                      Size: {item.size}
                    </p>
                    <div className="mt-2.5 flex items-center justify-between">
                      <div className="inline-flex items-center border border-[#DFCFC7] rounded-md bg-white">
                        <button
                          type="button"
                          onClick={() => changeCartQty(item.key, -1)}
                          aria-label="Decrease quantity"
                          className="p-1.5 text-[#5E4747] hover:text-[#261717] cursor-pointer"
                        >
                          <Minus className="w-3.5 h-3.5" />
                        </button>
                        <span className="px-2.5 text-xs font-semibold tabular-nums">
                          {item.qty}
                        </span>
                        <button
                          type="button"
                          onClick={() => changeCartQty(item.key, 1)}
                          aria-label="Increase quantity"
                          className="p-1.5 text-[#5E4747] hover:text-[#261717] cursor-pointer"
                        >
                          <Plus className="w-3.5 h-3.5" />
                        </button>
                      </div>
                      <button
                        type="button"
                        onClick={() => removeFromCart(item.key)}
                        aria-label="Remove item"
                        className="p-1.5 text-[#8D7676] hover:text-[#A82E58] cursor-pointer"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Cart Footer */}
        {cart.length > 0 && (
          <div className="p-6 bg-white border-t border-[#EADBD3] space-y-4">
            <div>
              <div className="flex justify-between text-xs text-[#5E4747] mb-1.5">
                <span>
                  {shipping === 0
                    ? 'Free Karachi delivery unlocked'
                    : `Add Rs ${(2000 - subtotal).toLocaleString()} more for free Karachi delivery`}
                </span>
                <span className="tabular-nums font-medium">{progress}%</span>
              </div>
              <div className="h-1.5 rounded-full bg-[#EFE5DF] overflow-hidden">
                <div
                  className="h-full bg-[#A82E58] transition-all duration-300"
                  style={{width: `${progress}%`}}
                />
              </div>
            </div>

            <div className="space-y-1.5 text-sm">
              <div className="flex justify-between text-[#6B5454]">
                <span>Subtotal</span>
                <span className="tabular-nums">Rs {subtotal.toLocaleString()}</span>
              </div>
              <div className="flex justify-between text-[#6B5454]">
                <span>Shipping</span>
                <span className="tabular-nums">
                  {shipping === 0 ? 'FREE' : `Rs ${shipping}`}
                </span>
              </div>
              <div className="flex justify-between font-bold text-base text-[#261717] pt-2 border-t border-[#EADBD3]">
                <span>Total</span>
                <span className="tabular-nums">Rs {total.toLocaleString()}</span>
              </div>
            </div>

            <div className="space-y-2">
              <button
                type="button"
                onClick={() => {
                  setCartOpen(false);
                  setCheckoutOpen(true);
                }}
                className="w-full py-3.5 px-5 rounded-lg bg-[#A82E58] text-white text-sm font-semibold hover:bg-[#8E2449] transition-colors cursor-pointer"
              >
                Proceed to Checkout
              </button>
              <a
                href={getCartWhatsAppUrl(cart, siteSettings.whatsappNumber)}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full inline-flex items-center justify-center gap-2 py-3 px-4 rounded-lg bg-[#EDF7F2] text-[#1B6B46] text-xs font-semibold hover:bg-[#DCF1E6] transition-colors"
              >
                <MessageCircle className="w-4 h-4" />
                Order via WhatsApp
              </a>
            </div>
          </div>
        )}
      </aside>
    </div>
  );
}
