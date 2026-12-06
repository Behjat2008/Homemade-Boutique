import {CheckCircle2, MessageCircle, X} from 'lucide-react';
import {useEffect, useState, type FormEvent} from 'react';
import {useAuth} from '../context/AuthContext';
import {useStore} from '../context/StoreContext';
import {apiRequest} from '../lib/api';
import {getOrderWhatsAppUrl} from '../lib/whatsapp';
import type {Order} from '../types';

const PAYMENT_METHODS = [
  'Cash on Delivery',
  'EasyPaisa',
  'JazzCash',
  'Bank Transfer',
];

export function CheckoutModal() {
  const {user} = useAuth();
  const {
    cart,
    checkoutOpen,
    setCheckoutOpen,
    clearCart,
    refreshProducts,
    saveGuestOrder,
    notify,
    siteSettings,
  } = useStore();

  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [city, setCity] = useState('Karachi');
  const [address, setAddress] = useState('');
  const [payment, setPayment] = useState(PAYMENT_METHODS[0]);

  const [promoInput, setPromoInput] = useState('');
  const [appliedPromo, setAppliedPromo] = useState<{
    code: string;
    discountPercent: number;
    discountAmount: number;
  } | null>(null);
  const [promoMessage, setPromoMessage] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [placedOrder, setPlacedOrder] = useState<Order | null>(null);

  useEffect(() => {
    if (checkoutOpen) {
      setPlacedOrder(null);
      setAppliedPromo(null);
      setPromoInput('');
      setPromoMessage('');
      if (user) {
        setName(user.name || '');
        setPhone(user.phone || '');
        setEmail(user.email || '');
        setCity(user.city || 'Karachi');
        setAddress(user.address || '');
      }
    }
  }, [checkoutOpen, user]);

  if (!checkoutOpen) return null;

  const subtotal = cart.reduce((s, i) => s + i.price * i.qty, 0);
  const shipping = subtotal >= 2000 || subtotal === 0 ? 0 : 200;
  const discount = appliedPromo
    ? Math.round((subtotal * appliedPromo.discountPercent) / 100)
    : 0;
  const total = Math.max(0, subtotal + shipping - discount);

  const handleApplyPromo = async () => {
    if (!promoInput.trim()) return;
    try {
      const res = await apiRequest<{
        valid: boolean;
        code: string;
        discountPercent: number;
        discountAmount: number;
      }>('/api/promo/validate', {
        method: 'POST',
        body: JSON.stringify({code: promoInput.trim(), subtotal}),
      });
      setAppliedPromo({
        code: res.code,
        discountPercent: res.discountPercent,
        discountAmount: res.discountAmount,
      });
      setPromoMessage(
        `${res.code} applied (${res.discountPercent}% off — Rs ${res.discountAmount.toLocaleString()} saved)`,
      );
      notify(`${res.discountPercent}% discount applied.`, 'success');
    } catch (err) {
      setAppliedPromo(null);
      setPromoMessage(err instanceof Error ? err.message : 'Invalid promo code.');
    }
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (cart.length === 0) return;
    setSubmitting(true);
    try {
      const res = await apiRequest<{order: Order}>('/api/orders', {
        method: 'POST',
        body: JSON.stringify({
          name,
          phone,
          email,
          city,
          address,
          payment,
          promoCode: appliedPromo?.code || null,
          items: cart.map((i) => ({
            pid: i.pid,
            size: i.size,
            color: i.color,
            qty: i.qty,
          })),
        }),
      });
      setPlacedOrder(res.order);
      saveGuestOrder(res.order);
      clearCart();
      await refreshProducts();
      notify(`Order ${res.order.id} placed successfully.`, 'success');
    } catch (err) {
      notify(err instanceof Error ? err.message : 'Could not place order.', 'error');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-[#261717]/55 backdrop-blur-xs flex items-center justify-center p-4"
      onClick={() => setCheckoutOpen(false)}
    >
      <div
        className="bg-[#FDF9F6] rounded-2xl max-w-2xl w-full max-h-[92vh] overflow-y-auto border border-[#EADBD3] shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="sticky top-0 z-10 flex items-center justify-between px-6 py-4 bg-[#FDF9F6]/95 border-b border-[#EADBD3]">
          <h2 className="font-display text-xl font-bold text-[#261717]">
            {placedOrder ? 'Order Confirmed' : 'Complete Your Order'}
          </h2>
          <button
            type="button"
            onClick={() => setCheckoutOpen(false)}
            aria-label="Close checkout"
            className="w-8 h-8 rounded-full border border-[#E5D3CB] bg-white flex items-center justify-center text-[#5E4747] cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {placedOrder ? (
          <div className="p-8 text-center space-y-5">
            <CheckCircle2 className="w-12 h-12 text-[#1B6B46] mx-auto" />
            <div>
              <p className="text-xs font-semibold uppercase tracking-widest text-[#1B6B46]">
                Order #{placedOrder.id} Confirmed
              </p>
              <h3 className="font-display text-2xl font-bold text-[#261717] mt-1">
                Shukriya, {placedOrder.name}!
              </h3>
              <p className="text-sm text-[#5E4747] mt-2 max-w-md mx-auto">
                Your handmade outfit order has been saved. Ammi will confirm your
                order on <strong>{placedOrder.phone}</strong> within 24 hours.
              </p>
            </div>

            <div className="bg-white rounded-xl border border-[#EADBD3] p-4 text-left text-sm space-y-2">
              {placedOrder.items.map((item, idx) => (
                <div key={idx} className="flex justify-between text-[#5E4747]">
                  <span>
                    {item.name} ({item.size}) x {item.qty}
                  </span>
                  <span className="tabular-nums font-medium text-[#261717]">
                    Rs {(item.price * item.qty).toLocaleString()}
                  </span>
                </div>
              ))}
              <div className="pt-2 border-t border-[#EADBD3] flex justify-between font-bold text-[#261717]">
                <span>Total ({placedOrder.payment})</span>
                <span className="tabular-nums">
                  Rs {placedOrder.total.toLocaleString()}
                </span>
              </div>
            </div>

            <div className="flex flex-wrap justify-center gap-3 pt-2">
              <a
                href={getOrderWhatsAppUrl(placedOrder, siteSettings.whatsappNumber)}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 px-5 py-3 rounded-lg bg-[#1B6B46] text-white text-sm font-semibold hover:bg-[#155437]"
              >
                <MessageCircle className="w-4 h-4" />
                Send Receipt on WhatsApp
              </a>
              <button
                type="button"
                onClick={() => setCheckoutOpen(false)}
                className="px-5 py-3 rounded-lg border border-[#DFCFC7] bg-white text-sm font-semibold text-[#261717] cursor-pointer"
              >
                Continue Shopping
              </button>
            </div>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="p-6 space-y-6">
            <div>
              <h3 className="text-sm font-semibold uppercase tracking-wide text-[#261717] mb-3">
                1. Delivery Details
              </h3>
              <div className="grid sm:grid-cols-2 gap-3.5">
                <div>
                  <label className="block text-xs font-medium text-[#5E4747] mb-1">
                    Full Name *
                  </label>
                  <input
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Sara Bibi"
                    className="w-full px-3.5 py-2.5 rounded-lg border border-[#DFCFC7] bg-white text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-[#5E4747] mb-1">
                    Phone / WhatsApp *
                  </label>
                  <input
                    type="tel"
                    required
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="03XXXXXXXXX"
                    className="w-full px-3.5 py-2.5 rounded-lg border border-[#DFCFC7] bg-white text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-[#5E4747] mb-1">
                    Email
                  </label>
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="optional@email.com"
                    className="w-full px-3.5 py-2.5 rounded-lg border border-[#DFCFC7] bg-white text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-[#5E4747] mb-1">
                    City *
                  </label>
                  <input
                    type="text"
                    required
                    value={city}
                    onChange={(e) => setCity(e.target.value)}
                    placeholder="Karachi, Lahore..."
                    className="w-full px-3.5 py-2.5 rounded-lg border border-[#DFCFC7] bg-white text-sm"
                  />
                </div>
                <div className="sm:col-span-2">
                  <label className="block text-xs font-medium text-[#5E4747] mb-1">
                    Complete Street Address *
                  </label>
                  <textarea
                    required
                    rows={2}
                    value={address}
                    onChange={(e) => setAddress(e.target.value)}
                    placeholder="House number, street, block / area..."
                    className="w-full px-3.5 py-2.5 rounded-lg border border-[#DFCFC7] bg-white text-sm"
                  />
                </div>
              </div>
            </div>

            <div>
              <h3 className="text-sm font-semibold uppercase tracking-wide text-[#261717] mb-3">
                2. Payment Method
              </h3>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                {PAYMENT_METHODS.map((m) => (
                  <button
                    key={m}
                    type="button"
                    onClick={() => setPayment(m)}
                    className={`px-3 py-2.5 rounded-lg border text-xs font-semibold text-center transition-colors cursor-pointer ${
                      payment === m
                        ? 'border-[#A82E58] bg-[#FFF0F5] text-[#A82E58]'
                        : 'border-[#DFCFC7] bg-white text-[#5E4747]'
                    }`}
                  >
                    {m}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <h3 className="text-sm font-semibold uppercase tracking-wide text-[#261717] mb-2">
                3. Promo Code
              </h3>
              <div className="flex gap-2">
                <input
                  type="text"
                  value={promoInput}
                  onChange={(e) => setPromoInput(e.target.value)}
                  placeholder="Try GULABI10, BABY15, EID25"
                  className="flex-1 px-3.5 py-2.5 rounded-lg border border-[#DFCFC7] bg-white text-sm"
                />
                <button
                  type="button"
                  onClick={() => void handleApplyPromo()}
                  className="px-4 py-2.5 rounded-lg bg-[#261717] text-white text-xs font-semibold hover:bg-[#3B2525] cursor-pointer"
                >
                  Apply
                </button>
              </div>
              {promoMessage && (
                <p
                  className={`mt-1.5 text-xs ${
                    appliedPromo ? 'text-[#1B6B46]' : 'text-[#A82E58]'
                  }`}
                >
                  {promoMessage}
                </p>
              )}
            </div>

            <div className="bg-white rounded-xl border border-[#EADBD3] p-4 space-y-2 text-sm">
              {cart.map((item) => (
                <div key={item.key} className="flex justify-between text-[#5E4747]">
                  <span>
                    {item.name} ({item.size}) x {item.qty}
                  </span>
                  <span className="tabular-nums">
                    Rs {(item.price * item.qty).toLocaleString()}
                  </span>
                </div>
              ))}
              {discount > 0 && (
                <div className="flex justify-between text-[#1B6B46]">
                  <span>Promo Discount ({appliedPromo?.code})</span>
                  <span className="tabular-nums">-Rs {discount.toLocaleString()}</span>
                </div>
              )}
              <div className="flex justify-between text-[#5E4747]">
                <span>Shipping</span>
                <span className="tabular-nums">
                  {shipping === 0 ? 'FREE' : `Rs ${shipping}`}
                </span>
              </div>
              <div className="flex justify-between font-bold text-base text-[#261717] pt-2 border-t border-[#EADBD3]">
                <span>Total Payable</span>
                <span className="tabular-nums">Rs {total.toLocaleString()}</span>
              </div>
            </div>

            <button
              type="submit"
              disabled={submitting || cart.length === 0}
              className="w-full py-3.5 px-6 rounded-lg bg-[#A82E58] text-white text-sm font-semibold hover:bg-[#8E2449] disabled:opacity-50 transition-colors cursor-pointer"
            >
              {submitting ? 'Confirming Order...' : `Place Order — Rs ${total.toLocaleString()}`}
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
