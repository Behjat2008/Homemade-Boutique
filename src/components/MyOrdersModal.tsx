import {MessageCircle, Package, Search, X} from 'lucide-react';
import {useEffect, useState, type FormEvent} from 'react';
import {useAuth} from '../context/AuthContext';
import {useStore} from '../context/StoreContext';
import {apiRequest} from '../lib/api';
import {getOrderWhatsAppUrl} from '../lib/whatsapp';
import type {CustomOrder, Order} from '../types';

export function MyOrdersModal() {
  const {user, openAuthModal} = useAuth();
  const {ordersModalOpen, setOrdersModalOpen, recentGuestOrders, siteSettings} = useStore();

  const [orders, setOrders] = useState<Order[]>([]);
  const [customOrders, setCustomOrders] = useState<CustomOrder[]>([]);
  const [loading, setLoading] = useState(false);

  // Guest order lookup
  const [trackId, setTrackId] = useState('');
  const [trackPhone, setTrackPhone] = useState('');
  const [trackedOrder, setTrackedOrder] = useState<Order | null>(null);
  const [trackError, setTrackError] = useState('');

  useEffect(() => {
    if (!ordersModalOpen) return;
    setTrackedOrder(null);
    setTrackError('');

    if (user?.role === 'customer') {
      setLoading(true);
      Promise.all([
        apiRequest<{orders: Order[]}>('/api/orders/my'),
        apiRequest<{customOrders: CustomOrder[]}>('/api/custom-orders/my'),
      ])
        .then(([ordRes, custRes]) => {
          setOrders(ordRes.orders);
          setCustomOrders(custRes.customOrders);
        })
        .catch(() => {
          setOrders(recentGuestOrders);
        })
        .finally(() => setLoading(false));
    } else {
      setOrders(recentGuestOrders);
      setCustomOrders([]);
    }
  }, [ordersModalOpen, user, recentGuestOrders]);

  if (!ordersModalOpen) return null;

  const handleTrack = async (e: FormEvent) => {
    e.preventDefault();
    setTrackError('');
    setTrackedOrder(null);
    try {
      const res = await apiRequest<{order: Order}>(
        `/api/orders/track?id=${encodeURIComponent(trackId.trim())}&phone=${encodeURIComponent(trackPhone.trim())}`,
      );
      setTrackedOrder(res.order);
    } catch (err) {
      setTrackError(
        err instanceof Error ? err.message : 'No matching order found.',
      );
    }
  };

  const displayOrders = trackedOrder
    ? [trackedOrder, ...orders.filter((o) => o.id !== trackedOrder.id)]
    : orders;

  return (
    <div
      className="fixed inset-0 z-50 bg-[#261717]/55 backdrop-blur-xs flex items-center justify-center p-4"
      onClick={() => setOrdersModalOpen(false)}
    >
      <div
        className="bg-[#FDF9F6] rounded-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto border border-[#EADBD3] shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="sticky top-0 z-10 px-6 py-4 bg-white border-b border-[#EADBD3] flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Package className="w-5 h-5 text-[#A82E58]" />
            <h2 className="font-display text-lg font-bold text-[#261717]">
              Mere Orders & Tracking
            </h2>
          </div>
          <button
            type="button"
            onClick={() => setOrdersModalOpen(false)}
            aria-label="Close orders modal"
            className="w-8 h-8 rounded-full border border-[#E5D3CB] flex items-center justify-center text-[#5E4747] cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-6 space-y-6">
          {/* Guest / Direct Order Lookup */}
          <form
            onSubmit={handleTrack}
            className="bg-white rounded-xl border border-[#EADBD3] p-4 space-y-3"
          >
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-semibold uppercase tracking-wide text-[#261717]">
                Track Order by ID & Phone
              </span>
              {!user && (
                <button
                  type="button"
                  onClick={() => {
                    setOrdersModalOpen(false);
                    openAuthModal('login');
                  }}
                  className="text-xs font-semibold text-[#A82E58] hover:underline cursor-pointer"
                >
                  Sign in to see full history
                </button>
              )}
            </div>
            <div className="grid sm:grid-cols-3 gap-2.5">
              <input
                type="text"
                required
                value={trackId}
                onChange={(e) => setTrackId(e.target.value)}
                placeholder="Order ID (e.g. GD-123456)"
                className="px-3 py-2 rounded-lg border border-[#DFCFC7] text-xs"
              />
              <input
                type="tel"
                required
                value={trackPhone}
                onChange={(e) => setTrackPhone(e.target.value)}
                placeholder="Phone (03XXXXXXXXX)"
                className="px-3 py-2 rounded-lg border border-[#DFCFC7] text-xs"
              />
              <button
                type="submit"
                className="inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-lg bg-[#261717] text-white text-xs font-semibold cursor-pointer"
              >
                <Search className="w-3.5 h-3.5" />
                Track Order
              </button>
            </div>
            {trackError && (
              <p className="text-xs text-[#A82E58]">{trackError}</p>
            )}
          </form>

          {/* Orders List */}
          <div>
            <h3 className="text-xs font-semibold uppercase tracking-wider text-[#6B5454] mb-3">
              Standard Orders ({displayOrders.length})
            </h3>
            {loading ? (
              <p className="text-sm text-[#6B5454]">Loading your orders...</p>
            ) : displayOrders.length === 0 ? (
              <div className="bg-white rounded-xl border border-[#EADBD3] p-8 text-center">
                <p className="text-sm text-[#6B5454]">
                  No orders found yet. Browse our handmade collection to place
                  your first order.
                </p>
              </div>
            ) : (
              <div className="space-y-3">
                {displayOrders.map((o) => (
                  <div
                    key={o.id}
                    className="bg-white rounded-xl border border-[#EADBD3] p-4 space-y-2.5"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div>
                        <span className="font-bold text-sm text-[#261717] tabular-nums">
                          Order #{o.id}
                        </span>
                        <span className="text-xs text-[#7A6161] ml-2">
                          {o.date} · {o.city}
                        </span>
                      </div>
                      <span className="text-xs font-semibold text-[#A82E58]">
                        Status: {o.status}
                      </span>
                    </div>

                    <div className="text-xs text-[#5E4747] space-y-1">
                      {o.items.map((item, idx) => (
                        <div key={idx} className="flex justify-between">
                          <span>
                            {item.name} ({item.size}) x {item.qty}
                          </span>
                          <span className="tabular-nums">
                            Rs {(item.price * item.qty).toLocaleString()}
                          </span>
                        </div>
                      ))}
                    </div>

                    <div className="pt-2 border-t border-[#F3E8E2] flex flex-wrap items-center justify-between gap-2">
                      <span className="text-xs font-bold text-[#261717] tabular-nums">
                        Total: Rs {o.total.toLocaleString()} · {o.payment}
                      </span>
                      <a
                        href={getOrderWhatsAppUrl(o, siteSettings.whatsappNumber)}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#1B6B46] hover:underline"
                      >
                        <MessageCircle className="w-3.5 h-3.5" />
                        WhatsApp Support
                      </a>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Custom Orders (when logged in) */}
          {customOrders.length > 0 && (
            <div>
              <h3 className="text-xs font-semibold uppercase tracking-wider text-[#6B5454] mb-3">
                Custom Design Requests ({customOrders.length})
              </h3>
              <div className="space-y-3">
                {customOrders.map((c) => (
                  <div
                    key={c.id}
                    className="bg-white rounded-xl border border-[#EADBD3] p-4 space-y-2"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-sm font-bold text-[#261717]">
                        {c.type} ({c.size}) · #{c.id}
                      </span>
                      <span className="text-xs font-semibold text-[#1B6B46]">
                        {c.status}
                      </span>
                    </div>
                    <p className="text-xs text-[#5E4747]">{c.desc}</p>
                    <div className="text-xs text-[#6B5454] flex flex-wrap gap-3 tabular-nums">
                      <span>Colors: {c.color}</span>
                      <span>Budget: {c.budget}</span>
                      {c.quotedPrice !== null && (
                        <span className="font-semibold text-[#261717]">
                          Studio Quote: Rs {c.quotedPrice.toLocaleString()}
                        </span>
                      )}
                    </div>
                    {c.adminNotes && (
                      <p className="text-xs text-[#261717] bg-[#F6EFEA] p-2.5 rounded-lg">
                        Studio Note: {c.adminNotes}
                      </p>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
