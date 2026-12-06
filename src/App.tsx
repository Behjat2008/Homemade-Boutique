import {useState} from 'react';
import {AboutAndFooter} from './components/AboutAndFooter';
import {AdminPanel} from './components/AdminPanel';
import {AuthModal} from './components/AuthModal';
import {CartDrawer} from './components/CartDrawer';
import {CheckoutModal} from './components/CheckoutModal';
import {CustomOrderSection} from './components/CustomOrderSection';
import {Header} from './components/Header';
import {HeroSection} from './components/HeroSection';
import {MyOrdersModal} from './components/MyOrdersModal';
import {ProductModal} from './components/ProductModal';
import {ShopSection} from './components/ShopSection';
import {ToastViewport} from './components/ToastViewport';
import {AuthProvider, useAuth} from './context/AuthContext';
import {StoreProvider} from './context/StoreContext';

function AppShell() {
  const {user} = useAuth();
  const [activeView, setActiveView] = useState<'store' | 'admin'>('store');

  const showAdmin = activeView === 'admin' && user?.role === 'admin';

  return (
    <div className="min-h-screen flex flex-col bg-[#FDF9F6] text-[#261717]">
      <ToastViewport />

      {showAdmin ? (
        <AdminPanel onBackToStore={() => setActiveView('store')} />
      ) : (
        <>
          <Header activeView={activeView} onSwitchView={setActiveView} />
          <main className="flex-1">
            <HeroSection />
            <ShopSection />
            <CustomOrderSection />
            <AboutAndFooter onOpenAdmin={() => setActiveView('admin')} />
          </main>
        </>
      )}

      <CartDrawer />
      <ProductModal />
      <CheckoutModal />
      <MyOrdersModal />
      <AuthModal onEnterAdmin={() => setActiveView('admin')} />
    </div>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <StoreProvider>
        <AppShell />
      </StoreProvider>
    </AuthProvider>
  );
}
