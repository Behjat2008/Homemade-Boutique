import {Check, MessageCircle} from 'lucide-react';
import {useState, type FormEvent} from 'react';
import {useAuth} from '../context/AuthContext';
import {useStore} from '../context/StoreContext';
import {apiRequest} from '../lib/api';
import {getDirectWhatsAppUrl} from '../lib/whatsapp';

interface AboutAndFooterProps {
  onOpenAdmin: () => void;
}

const TESTIMONIALS = [
  {
    name: 'Fatima Azeem',
    loc: 'Karachi, DHA',
    text: 'Meri beti ki 2nd birthday ke liye party frock mangwai — bilkul wahi mila jo chaahti thi! Quality laajawaab hai.',
  },
  {
    name: 'Sara Raza',
    loc: 'Karachi, Gulshan',
    text: 'Eid ke liye sharara set order kiya tha — itna sundar aaya! Packing bhi beautiful thi. Shukriya GulabiDupatta!',
  },
  {
    name: 'Mariam Khan',
    loc: 'Lahore',
    text: 'Jhabla itna soft tha ke meri 1 saal ki bachchi ne poora din pehna. Custom color bhi bilkul sahi dia. Must buy!',
  },
];

export function AboutAndFooter({onOpenAdmin}: AboutAndFooterProps) {
  const {user, openAuthModal} = useAuth();
  const {setActiveFilter, setOrdersModalOpen, notify, siteSettings} = useStore();
  const [nlEmail, setNlEmail] = useState('');
  const [subscribing, setSubscribing] = useState(false);

  const handleSubscribe = async (e: FormEvent) => {
    e.preventDefault();
    if (!nlEmail.trim()) return;
    setSubscribing(true);
    try {
      const res = await apiRequest<{alreadySubscribed: boolean}>(
        '/api/newsletter',
        {
          method: 'POST',
          body: JSON.stringify({email: nlEmail.trim()}),
        },
      );
      if (res.alreadySubscribed) {
        notify('Aap pehle se subscribed hain.', 'info');
      } else {
        notify('Welcome! Naye designs ki updates inbox mein milengi.', 'success');
      }
      setNlEmail('');
    } catch (err) {
      notify(err instanceof Error ? err.message : 'Subscription failed.', 'error');
    } finally {
      setSubscribing(false);
    }
  };

  const jumpToCategory = (cat: string) => {
    setActiveFilter(cat);
    document.getElementById('shop')?.scrollIntoView({behavior: 'smooth'});
  };

  return (
    <>
      {/* About & Testimonials */}
      <section id="about" className="py-16 bg-[#F6EFEA] border-t border-[#EADBD3]">
        <div className="max-w-[1200px] mx-auto px-5 space-y-16">
          <div className="grid md:grid-cols-12 gap-10 items-center">
            <div className="md:col-span-5">
              <div className="rounded-2xl overflow-hidden border border-[#EADBD3] bg-white aspect-[4/3]">
                <img
                  src="/src/assets/images/prod_gulabi_frock_1796364268296.jpg"
                  alt="Handmade cotton baby frock with gota trim"
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover"
                />
              </div>
            </div>

            <div className="md:col-span-7">
              <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#A82E58]">
                Hamari Kahani · 20+ Years Craftsmanship
              </p>
              <h2 className="font-display text-3xl sm:text-4xl font-bold text-[#261717] mt-2">
                Ammi ke haath, aapki bachchi ki muskaan.
              </h2>
              <p className="mt-4 text-sm sm:text-base text-[#5E4747] leading-relaxed">
                Ek ek kapra Ammi ke haathon se bana hua. 20+ saal ka tajurba,
                sirf aapki bachchiyon ke liye. Karachi se poori Pakistan mein
                bhej rahe hain — factory ka koi kaam nahi, sirf haath ka kaam.
              </p>

              <ul className="mt-6 grid sm:grid-cols-2 gap-3 text-sm text-[#261717]">
                {[
                  '100% hand-stitched — never factory mass-produced',
                  'Soft, breathable pure summer cotton',
                  'Gentle seams safe for toddlers (1–5 years)',
                  'Cash on Delivery, EasyPaisa & JazzCash',
                ].map((point) => (
                  <li key={point} className="flex items-start gap-2.5">
                    <span className="w-5 h-5 rounded-full bg-[#EDF7F2] text-[#1B6B46] flex items-center justify-center shrink-0 mt-0.5">
                      <Check className="w-3 h-3" />
                    </span>
                    <span>{point}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          {/* Mammaon ki awaazein */}
          <div className="pt-10 border-t border-[#DFCFC7]">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#1B6B46]">
                  Customer Stories
                </p>
                <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#261717] mt-1">
                  Mammaon ki Awaazein
                </h2>
              </div>
              <a
                href={getDirectWhatsAppUrl(siteSettings.whatsappNumber)}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 text-xs font-semibold text-[#1B6B46] hover:underline"
              >
                <MessageCircle className="w-4 h-4" />
                Chat on WhatsApp ({siteSettings.phone})
              </a>
            </div>

            <div className="grid md:grid-cols-3 gap-6">
              {TESTIMONIALS.map((t) => (
                <div
                  key={t.name}
                  className="bg-white rounded-2xl border border-[#EADBD3] p-6"
                >
                  <div className="text-xs text-[#D48A1D] tracking-wider">
                    ★★★★★
                  </div>
                  <p className="mt-3 text-sm text-[#5E4747] leading-relaxed italic">
                    &ldquo;{t.text}&rdquo;
                  </p>
                  <div className="mt-4 pt-3 border-t border-[#F3E8E2]">
                    <div className="text-sm font-bold text-[#261717]">
                      {t.name}
                    </div>
                    <div className="text-xs text-[#7A6161]">{t.loc}</div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Newsletter */}
      <section className="py-14 bg-[#A82E58] text-white">
        <div className="max-w-[1200px] mx-auto px-5 flex flex-col md:flex-row items-center justify-between gap-6">
          <div>
            <h2 className="font-display text-2xl sm:text-3xl font-bold">
              Naye designs sabse pehle aapke paas.
            </h2>
            <p className="text-sm text-white/85 mt-1">
              Eid, summer aur festive collections ki news seedha inbox mein.
            </p>
          </div>
          <form
            onSubmit={handleSubscribe}
            className="flex w-full md:w-auto gap-2.5"
          >
            <input
              type="email"
              required
              value={nlEmail}
              onChange={(e) => setNlEmail(e.target.value)}
              placeholder="Email address likhein"
              className="flex-1 md:w-72 px-4 py-3 rounded-lg bg-white text-[#261717] text-sm focus:outline-none"
            />
            <button
              type="submit"
              disabled={subscribing}
              className="px-5 py-3 rounded-lg bg-[#261717] text-white text-sm font-semibold hover:bg-[#3B2525] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              {subscribing ? 'Saving...' : 'Subscribe'}
            </button>
          </form>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-[#1F1313] text-[#D7C7C7] py-14">
        <div className="max-w-[1200px] mx-auto px-5">
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-8 pb-10 border-b border-white/10">
            <div>
              <div className="font-display text-xl font-bold text-white">
                {siteSettings.brandName}
              </div>
              <p className="mt-3 text-xs text-[#B5A0A0] leading-relaxed">
                {siteSettings.tagline}
              </p>
            </div>

            <div>
              <h4 className="text-xs font-semibold uppercase tracking-wider text-white mb-3">
                Shop & Account
              </h4>
              <ul className="space-y-2 text-xs">
                <li>
                  <button
                    type="button"
                    onClick={() => jumpToCategory('all')}
                    className="hover:text-white cursor-pointer"
                  >
                    All Dresses
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() => setOrdersModalOpen(true)}
                    className="hover:text-white cursor-pointer"
                  >
                    My Orders & Tracking
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() => openAuthModal('login')}
                    className="hover:text-white cursor-pointer"
                  >
                    {user ? 'My Account' : 'Sign In / Register'}
                  </button>
                </li>
                {user?.role === 'admin' && (
                  <li>
                    <button
                      type="button"
                      onClick={onOpenAdmin}
                      className="hover:text-white cursor-pointer"
                    >
                      Admin Panel
                    </button>
                  </li>
                )}
              </ul>
            </div>

            <div>
              <h4 className="text-xs font-semibold uppercase tracking-wider text-white mb-3">
                Categories
              </h4>
              <ul className="space-y-2 text-xs">
                {[
                  {id: 'frock', label: 'Frocks'},
                  {id: 'jhabla', label: 'Jhablay'},
                  {id: 'shalwar', label: 'Shalwar Kameez'},
                  {id: 'sharara', label: 'Sharara Set'},
                  {id: 'ghaghra', label: 'Ghaghra Choli'},
                ].map((c) => (
                  <li key={c.id}>
                    <button
                      type="button"
                      onClick={() => jumpToCategory(c.id)}
                      className="hover:text-white cursor-pointer"
                    >
                      {c.label}
                    </button>
                  </li>
                ))}
              </ul>
            </div>

            <div>
              <h4 className="text-xs font-semibold uppercase tracking-wider text-white mb-3">
                Contact Studio
              </h4>
              <ul className="space-y-2 text-xs text-[#B5A0A0]">
                <li>Phone / WhatsApp: {siteSettings.phone}</li>
                <li>Email: {siteSettings.email}</li>
                <li>{siteSettings.location}</li>
              </ul>
            </div>
          </div>

          <div className="pt-6 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-[#8E7979]">
            <span>{siteSettings.copyrightText}</span>
            <span>{siteSettings.paymentSummary}</span>
          </div>
        </div>
      </footer>
    </>
  );
}
