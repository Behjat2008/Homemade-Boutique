import {Menu, ShoppingBag, User, X, ShieldCheck} from 'lucide-react';
import {useState} from 'react';
import {useAuth} from '../context/AuthContext';
import {useStore} from '../context/StoreContext';

interface HeaderProps {
  activeView: 'store' | 'admin';
  onSwitchView: (view: 'store' | 'admin') => void;
}

export function Header({activeView, onSwitchView}: HeaderProps) {
  const {user, openAuthModal} = useAuth();
  const {cart, setCartOpen, setOrdersModalOpen, siteSettings} = useStore();
  const [mobileOpen, setMobileOpen] = useState(false);

  const cartCount = cart.reduce((sum, item) => sum + item.qty, 0);

  const scrollToSection = (id: string) => {
    if (activeView !== 'store') {
      onSwitchView('store');
      setTimeout(() => {
        document.getElementById(id)?.scrollIntoView({behavior: 'smooth'});
      }, 60);
    } else {
      document.getElementById(id)?.scrollIntoView({behavior: 'smooth'});
    }
    setMobileOpen(false);
  };

  return (
    <header className="sticky top-0 z-40 bg-[#FDF9F6]/95 backdrop-blur-md border-b border-[#EADBD3]">
      <div className="max-w-[1200px] mx-auto px-5 h-16 flex items-center justify-between gap-8">
        {/* Zone 1: Single text element wordmark */}
        <button
          type="button"
          onClick={() => scrollToSection('home')}
          className="font-display text-xl font-bold tracking-tight text-[#A82E58] whitespace-nowrap shrink-0 cursor-pointer"
        >
          {siteSettings.brandName}
        </button>

        {/* Zone 2: Clean single-line navigation links */}
        <nav className="hidden md:flex items-center gap-7 text-sm font-medium text-[#5E4747]">
          <button
            type="button"
            onClick={() => scrollToSection('home')}
            className="hover:text-[#A82E58] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            Home
          </button>
          <button
            type="button"
            onClick={() => scrollToSection('shop')}
            className="hover:text-[#A82E58] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            Shop
          </button>
          <button
            type="button"
            onClick={() => scrollToSection('custom')}
            className="hover:text-[#A82E58] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            Custom Order
          </button>
          <button
            type="button"
            onClick={() => scrollToSection('about')}
            className="hover:text-[#A82E58] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            Our Story
          </button>
          <button
            type="button"
            onClick={() => {
              setMobileOpen(false);
              setOrdersModalOpen(true);
            }}
            className="hover:text-[#A82E58] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            My Orders
          </button>
        </nav>

        {/* Zone 3: Account & Bag controls */}
        <div className="flex items-center gap-2.5 shrink-0">
          {user?.role === 'admin' ? (
            <button
              type="button"
              onClick={() =>
                onSwitchView(activeView === 'admin' ? 'store' : 'admin')
              }
              className="hidden sm:inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-semibold bg-[#261717] text-white hover:bg-[#3B2525] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <ShieldCheck className="w-3.5 h-3.5" />
              {activeView === 'admin' ? 'View Store' : 'Admin Panel'}
            </button>
          ) : (
            <button
              type="button"
              onClick={() => openAuthModal('login')}
              className="hidden sm:inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-semibold border border-[#E5D3CB] bg-white text-[#261717] hover:border-[#A82E58] hover:text-[#A82E58] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <User className="w-3.5 h-3.5" />
              {user ? user.name.split(' ')[0] : 'Sign In'}
            </button>
          )}

          <button
            type="button"
            onClick={() => setCartOpen(true)}
            aria-label="Open shopping bag"
            className="relative inline-flex items-center gap-2 px-3.5 py-2 rounded-lg text-xs font-semibold bg-[#A82E58] text-white hover:bg-[#8E2449] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <ShoppingBag className="w-4 h-4" />
            <span className="tabular-nums">Bag ({cartCount})</span>
          </button>

          <button
            type="button"
            onClick={() => setMobileOpen((v) => !v)}
            aria-label="Toggle menu"
            className="md:hidden inline-flex items-center justify-center w-10 h-10 rounded-lg border border-[#E5D3CB] bg-white text-[#261717] cursor-pointer"
          >
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Navigation Drawer */}
      {mobileOpen && (
        <div className="md:hidden border-t border-[#EADBD3] bg-[#FDF9F6] px-5 py-4 space-y-2">
          <button
            type="button"
            onClick={() => scrollToSection('home')}
            className="block w-full text-left py-2.5 text-sm font-medium text-[#261717]"
          >
            Home
          </button>
          <button
            type="button"
            onClick={() => scrollToSection('shop')}
            className="block w-full text-left py-2.5 text-sm font-medium text-[#261717]"
          >
            Shop Collection
          </button>
          <button
            type="button"
            onClick={() => scrollToSection('custom')}
            className="block w-full text-left py-2.5 text-sm font-medium text-[#261717]"
          >
            Custom Order
          </button>
          <button
            type="button"
            onClick={() => scrollToSection('about')}
            className="block w-full text-left py-2.5 text-sm font-medium text-[#261717]"
          >
            Our Story
          </button>
          <button
            type="button"
            onClick={() => {
              setMobileOpen(false);
              setOrdersModalOpen(true);
            }}
            className="block w-full text-left py-2.5 text-sm font-medium text-[#261717]"
          >
            My Orders & Tracking
          </button>
          <div className="pt-2 border-t border-[#EADBD3] flex gap-2">
            {user?.role === 'admin' ? (
              <button
                type="button"
                onClick={() => {
                  setMobileOpen(false);
                  onSwitchView(activeView === 'admin' ? 'store' : 'admin');
                }}
                className="flex-1 py-2.5 px-4 rounded-lg bg-[#261717] text-white text-sm font-semibold"
              >
                {activeView === 'admin' ? 'View Store' : 'Admin Panel'}
              </button>
            ) : (
              <button
                type="button"
                onClick={() => {
                  setMobileOpen(false);
                  openAuthModal('login');
                }}
                className="flex-1 py-2.5 px-4 rounded-lg border border-[#E5D3CB] bg-white text-[#261717] text-sm font-semibold"
              >
                {user ? `Account (${user.name.split(' ')[0]})` : 'Sign In'}
              </button>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
