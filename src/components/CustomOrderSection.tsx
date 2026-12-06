import {CheckCircle2, MessageCircle, Scissors} from 'lucide-react';
import {useEffect, useState, type FormEvent} from 'react';
import {useAuth} from '../context/AuthContext';
import {useStore} from '../context/StoreContext';
import {apiRequest} from '../lib/api';
import {getCustomWhatsAppUrl} from '../lib/whatsapp';
import type {CustomOrder} from '../types';

export function CustomOrderSection() {
  const {user} = useAuth();
  const {notify, siteSettings} = useStore();

  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [size, setSize] = useState('');
  const [type, setType] = useState('');
  const [color, setColor] = useState('');
  const [desc, setDesc] = useState('');
  const [city, setCity] = useState('Karachi');
  const [budget, setBudget] = useState('Rs 1,500 – 3,000');
  const [imgurl, setImgurl] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [submittedOrder, setSubmittedOrder] = useState<CustomOrder | null>(null);

  useEffect(() => {
    if (user && user.role === 'customer') {
      setName((prev) => prev || user.name);
      setPhone((prev) => prev || user.phone);
      setEmail((prev) => prev || user.email);
      setCity((prev) => prev || user.city || 'Karachi');
    }
  }, [user]);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const res = await apiRequest<{customOrder: CustomOrder}>(
        '/api/custom-orders',
        {
          method: 'POST',
          body: JSON.stringify({
            name,
            phone,
            email,
            size,
            type,
            color,
            desc,
            city,
            budget,
            imgurl,
          }),
        },
      );
      setSubmittedOrder(res.customOrder);
      notify(
        `Custom design request ${res.customOrder.id} submitted!`,
        'success',
      );
      setSize('');
      setType('');
      setColor('');
      setDesc('');
      setImgurl('');
    } catch (err) {
      notify(
        err instanceof Error ? err.message : 'Failed to submit custom order.',
        'error',
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section id="custom" className="py-16 bg-[#FDF9F6] border-t border-[#EADBD3]">
      <div className="max-w-[1200px] mx-auto px-5">
        <div className="grid lg:grid-cols-12 gap-10 items-start">
          {/* Left Story & Process */}
          <div className="lg:col-span-5">
            <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#1B6B46]">
              Bespoke Stitching
            </p>
            <h2 className="font-display text-3xl sm:text-4xl font-bold text-[#261717] mt-2">
              Apni Marzi Ka Custom Design
            </h2>
            <p className="mt-4 text-sm text-[#5E4747] leading-relaxed">
              Jo dil chahe — Ammi bana degi. Choose your child&apos;s exact age
              fit (1 to 5 years), fabric color, gota or mirror-work detailing,
              and gift packing.
            </p>

            <div className="mt-8 space-y-4 border-t border-[#EADBD3] pt-6">
              <div>
                <h3 className="text-sm font-bold text-[#261717]">
                  01. Share Your Design Idea
                </h3>
                <p className="text-xs text-[#6B5454] mt-1">
                  Tell us the dress style, shades, embroidery, or share a
                  reference image URL.
                </p>
              </div>
              <div>
                <h3 className="text-sm font-bold text-[#261717]">
                  02. Quote & Stitching Confirmation
                </h3>
                <p className="text-xs text-[#6B5454] mt-1">
                  We review your request in our studio and confirm pricing via
                  WhatsApp or your account within 24 hours.
                </p>
              </div>
              <div>
                <h3 className="text-sm font-bold text-[#261717]">
                  03. Hand-Stitched & Delivered
                </h3>
                <p className="text-xs text-[#6B5454] mt-1">
                  Crafted from breathable cotton and delivered across Pakistan.
                </p>
              </div>
            </div>
          </div>

          {/* Right Form */}
          <div className="lg:col-span-7 bg-white rounded-2xl border border-[#EADBD3] p-6 sm:p-8">
            {submittedOrder ? (
              <div className="py-8 text-center space-y-4">
                <CheckCircle2 className="w-11 h-11 text-[#1B6B46] mx-auto" />
                <p className="text-xs font-semibold uppercase tracking-widest text-[#1B6B46]">
                  Request #{submittedOrder.id} Saved
                </p>
                <h3 className="font-display text-2xl font-bold text-[#261717]">
                  Custom Request Received
                </h3>
                <p className="text-sm text-[#5E4747] max-w-md mx-auto">
                  Thank you, {submittedOrder.name}. Track this request in{' '}
                  <strong>My Orders</strong> or message Ammi directly on
                  WhatsApp.
                </p>
                <div className="flex flex-wrap justify-center gap-3 pt-2">
                  <a
                    href={getCustomWhatsAppUrl(
                      {
                        name: submittedOrder.name,
                        type: submittedOrder.type,
                        size: submittedOrder.size,
                        color: submittedOrder.color,
                        desc: submittedOrder.desc,
                        city: submittedOrder.city,
                      },
                      siteSettings.whatsappNumber,
                    )}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-[#1B6B46] text-white text-xs font-semibold"
                  >
                    <MessageCircle className="w-4 h-4" />
                    Discuss on WhatsApp
                  </a>
                  <button
                    type="button"
                    onClick={() => setSubmittedOrder(null)}
                    className="px-5 py-2.5 rounded-lg border border-[#DFCFC7] text-xs font-semibold text-[#261717] cursor-pointer"
                  >
                    Submit Another Design
                  </button>
                </div>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-4">
                <div className="flex items-center gap-2 pb-3 border-b border-[#F3E8E2]">
                  <Scissors className="w-4 h-4 text-[#A82E58]" />
                  <h3 className="font-display text-lg font-bold text-[#261717]">
                    Custom Design Form
                  </h3>
                </div>

                <div className="grid sm:grid-cols-2 gap-3.5">
                  <div>
                    <label className="block text-xs font-medium text-[#5E4747] mb-1">
                      Aapka Naam *
                    </label>
                    <input
                      type="text"
                      required
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="Jaise Sara Bibi"
                      className="w-full px-3.5 py-2.5 rounded-lg border border-[#DFCFC7] bg-[#FDF9F6] text-sm"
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
                      className="w-full px-3.5 py-2.5 rounded-lg border border-[#DFCFC7] bg-[#FDF9F6] text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-[#5E4747] mb-1">
                      Email Address
                    </label>
                    <input
                      type="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="optional@email.com"
                      className="w-full px-3.5 py-2.5 rounded-lg border border-[#DFCFC7] bg-[#FDF9F6] text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-[#5E4747] mb-1">
                      Bachy ki Umar *
                    </label>
                    <select
                      required
                      value={size}
                      onChange={(e) => setSize(e.target.value)}
                      className="w-full px-3.5 py-2.5 rounded-lg border border-[#DFCFC7] bg-[#FDF9F6] text-sm"
                    >
                      <option value="">Select karein...</option>
                      <option value="1 saal">1 saal</option>
                      <option value="2 saal">2 saal</option>
                      <option value="3 saal">3 saal</option>
                      <option value="4 saal">4 saal</option>
                      <option value="5 saal">5 saal</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-[#5E4747] mb-1">
                      Dress Type *
                    </label>
                    <select
                      required
                      value={type}
                      onChange={(e) => setType(e.target.value)}
                      className="w-full px-3.5 py-2.5 rounded-lg border border-[#DFCFC7] bg-[#FDF9F6] text-sm"
                    >
                      <option value="">Select karein...</option>
                      <option value="Frock (Party/Casual)">Frock (Party/Casual)</option>
                      <option value="Jhabla">Jhabla</option>
                      <option value="Shalwar Kameez">Shalwar Kameez</option>
                      <option value="Sharara Set">Sharara Set</option>
                      <option value="Ghaghra Choli">Ghaghra Choli</option>
                      <option value="Kurta Shalwar">Kurta Shalwar</option>
                      <option value="Other">Other</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-[#5E4747] mb-1">
                      Color(s) *
                    </label>
                    <input
                      type="text"
                      required
                      value={color}
                      onChange={(e) => setColor(e.target.value)}
                      placeholder="Gulabi, safed, ferozi"
                      className="w-full px-3.5 py-2.5 rounded-lg border border-[#DFCFC7] bg-[#FDF9F6] text-sm"
                    />
                  </div>
                  <div className="sm:col-span-2">
                    <label className="block text-xs font-medium text-[#5E4747] mb-1">
                      Design ki Tafsilat *
                    </label>
                    <textarea
                      required
                      rows={3}
                      value={desc}
                      onChange={(e) => setDesc(e.target.value)}
                      placeholder="Embroidery, gota, lace, sleeves style waghera detail mein likhein..."
                      className="w-full px-3.5 py-2.5 rounded-lg border border-[#DFCFC7] bg-[#FDF9F6] text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-[#5E4747] mb-1">
                      Delivery City *
                    </label>
                    <input
                      type="text"
                      required
                      value={city}
                      onChange={(e) => setCity(e.target.value)}
                      placeholder="Karachi, Lahore..."
                      className="w-full px-3.5 py-2.5 rounded-lg border border-[#DFCFC7] bg-[#FDF9F6] text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-[#5E4747] mb-1">
                      Budget Range (PKR)
                    </label>
                    <select
                      value={budget}
                      onChange={(e) => setBudget(e.target.value)}
                      className="w-full px-3.5 py-2.5 rounded-lg border border-[#DFCFC7] bg-[#FDF9F6] text-sm"
                    >
                      <option>Rs 800 – 1,500</option>
                      <option>Rs 1,500 – 3,000</option>
                      <option>Rs 3,000 – 5,000</option>
                      <option>Rs 5,000+</option>
                    </select>
                  </div>
                  <div className="sm:col-span-2">
                    <label className="block text-xs font-medium text-[#5E4747] mb-1">
                      Reference Image Link (optional)
                    </label>
                    <input
                      type="url"
                      value={imgurl}
                      onChange={(e) => setImgurl(e.target.value)}
                      placeholder="https://..."
                      className="w-full px-3.5 py-2.5 rounded-lg border border-[#DFCFC7] bg-[#FDF9F6] text-sm"
                    />
                  </div>
                </div>

                <div className="pt-2 flex flex-wrap gap-3">
                  <button
                    type="submit"
                    disabled={submitting}
                    className="flex-1 py-3 px-5 rounded-lg bg-[#A82E58] text-white text-sm font-semibold hover:bg-[#8E2449] disabled:opacity-50 transition-colors cursor-pointer"
                  >
                    {submitting ? 'Submitting...' : 'Submit Custom Order'}
                  </button>
                  <a
                    href={getCustomWhatsAppUrl(
                      {
                        name,
                        type,
                        size,
                        color,
                        desc,
                        city,
                      },
                      siteSettings.whatsappNumber,
                    )}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center justify-center gap-2 py-3 px-5 rounded-lg bg-[#EDF7F2] text-[#1B6B46] text-sm font-semibold hover:bg-[#DCF1E6] transition-colors"
                  >
                    <MessageCircle className="w-4 h-4" />
                    WhatsApp
                  </a>
                </div>
              </form>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
