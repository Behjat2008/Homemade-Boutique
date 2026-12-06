import {ArrowRight, MessageCircle} from 'lucide-react';
import {useStore} from '../context/StoreContext';
import {getDirectWhatsAppUrl} from '../lib/whatsapp';

export function HeroSection() {
  const {siteSettings} = useStore();
  const scrollTo = (id: string) => {
    document.getElementById(id)?.scrollIntoView({behavior: 'smooth'});
  };

  return (
    <section id="home" className="bg-[#FDF9F6] pt-10 pb-14 border-b border-[#EADBD3]">
      <div className="max-w-[1200px] mx-auto px-5">
        <div className="grid lg:grid-cols-12 gap-8 lg:gap-10 items-stretch">
          {/* Left Editorial Content */}
          <div className="lg:col-span-6 flex flex-col justify-center py-2">
            <p className="text-xs font-semibold tracking-[0.16em] uppercase text-[#A82E58] mb-4">
              Karachi Handmade Babywear · Ages 1 to 5
            </p>
            <h1 className="font-display text-4xl sm:text-5xl lg:text-[54px] font-bold text-[#261717] leading-[1.08] tracking-tight text-balance">
              Pyari <span className="italic text-[#A82E58]">frock</span>, hawadaar{' '}
              <span className="italic text-[#A82E58]">jhabla</span>, Mamta ka pyaar.
            </h1>
            <p className="mt-5 text-base sm:text-[17px] text-[#5E4747] leading-relaxed max-w-xl">
              Ek ek kapra Ammi ke haathon se bana hua — 100% pure breathable cotton,
              soft gota kinari, aur sirf 1 se 5 saal ki bachchiyon ke liye.
            </p>

            <div className="mt-8 flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={() => scrollTo('shop')}
                className="inline-flex items-center gap-2 px-6 py-3.5 rounded-lg bg-[#A82E58] text-white text-sm font-semibold hover:bg-[#8E2449] transition-colors cursor-pointer"
              >
                Abhi Dekho
                <ArrowRight className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => scrollTo('custom')}
                className="inline-flex items-center gap-2 px-6 py-3.5 rounded-lg border border-[#D9C6BE] bg-white text-[#261717] text-sm font-semibold hover:border-[#A82E58] hover:text-[#A82E58] transition-colors cursor-pointer"
              >
                Custom Design Order
              </button>
              <a
                href={getDirectWhatsAppUrl(siteSettings.whatsappNumber)}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 px-5 py-3.5 rounded-lg text-sm font-semibold text-[#1B6B46] bg-[#EDF7F2] hover:bg-[#DCF1E6] transition-colors"
              >
                <MessageCircle className="w-4 h-4" />
                WhatsApp
              </a>
            </div>
          </div>

          {/* Right Studio Photography */}
          <div className="lg:col-span-6">
            <div className="relative h-72 sm:h-96 lg:h-full min-h-[340px] rounded-2xl overflow-hidden border border-[#EADBD3] bg-[#F5ECE6]">
              <img
                src="/src/assets/images/hero_baby_boutique_1796364268291.jpg"
                alt="Handmade pastel pink cotton baby frock laid on natural cream linen with jasmine flowers"
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover"
              />
              <div className="absolute inset-x-0 bottom-0 p-5 bg-gradient-to-t from-[#261717]/75 via-[#261717]/30 to-transparent">
                <p className="text-xs font-medium text-white/90">
                  Summer Collection 2026 · Hand-finished Gota & Cotton Lawn
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Full-Width 4-Column Trust & Metrics Row */}
        <div className="mt-10 pt-8 border-t border-[#EADBD3] grid grid-cols-2 lg:grid-cols-4 gap-6">
          <div>
            <div className="font-display text-2xl font-bold text-[#261717] tabular-nums">
              500+ Families
            </div>
            <p className="text-xs text-[#6B5454] mt-1">
              Karachi, Lahore & Islamabad deliveries
            </p>
          </div>
          <div>
            <div className="font-display text-2xl font-bold text-[#261717]">
              100% Pure Cotton
            </div>
            <p className="text-xs text-[#6B5454] mt-1">
              Breathable summer lawn & gentle seams
            </p>
          </div>
          <div>
            <div className="font-display text-2xl font-bold text-[#261717] tabular-nums">
              Free Delivery
            </div>
            <p className="text-xs text-[#6B5454] mt-1">
              On Karachi orders Rs 2,000 and above
            </p>
          </div>
          <div>
            <div className="font-display text-2xl font-bold text-[#261717]">
              7-Day Return
            </div>
            <p className="text-xs text-[#6B5454] mt-1">
              COD, EasyPaisa, JazzCash & Bank Transfer
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
