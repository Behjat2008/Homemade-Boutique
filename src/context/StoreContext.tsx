import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from 'react';
import {apiRequest} from '../lib/api';
import {useAuth} from './AuthContext';
import type {CartItem, Category, Order, Product, SiteSettings} from '../types';

export interface ToastItem {
  id: string;
  message: string;
  tone: 'info' | 'success' | 'error';
}

interface StoreContextValue {
  products: Product[];
  categories: Category[];
  siteSettings: SiteSettings;
  refreshSettings: () => Promise<void>;
  loadingProducts: boolean;
  activeFilter: string;
  setActiveFilter: (cat: string) => void;
  searchQuery: string;
  setSearchQuery: (q: string) => void;
  sortBy: string;
  setSortBy: (s: string) => void;
  cart: CartItem[];
  wishlist: number[];
  cartOpen: boolean;
  setCartOpen: (open: boolean) => void;
  checkoutOpen: boolean;
  setCheckoutOpen: (open: boolean) => void;
  ordersModalOpen: boolean;
  setOrdersModalOpen: (open: boolean) => void;
  selectedProduct: Product | null;
  setSelectedProduct: (product: Product | null) => void;
  selectedSizes: Record<number, string>;
  selectSize: (pid: number, size: string) => void;
  addToCart: (product: Product, size?: string, qty?: number, color?: string) => void;
  removeFromCart: (key: string) => void;
  changeCartQty: (key: string, delta: number) => void;
  clearCart: () => void;
  toggleWishlist: (pid: number) => Promise<void>;
  refreshProducts: () => Promise<void>;
  recentGuestOrders: Order[];
  saveGuestOrder: (order: Order) => void;
  toasts: ToastItem[];
  notify: (message: string, tone?: 'info' | 'success' | 'error') => void;
  dismissToast: (id: string) => void;
}

const StoreContext = createContext<StoreContextValue | null>(null);

const CART_STORAGE_KEY = 'gd_cart_v2';
const WISH_STORAGE_KEY = 'gd_wish_v2';
const GUEST_ORDERS_KEY = 'gd_guest_orders_v2';

const DEFAULT_SITE_SETTINGS: SiteSettings = {
  brandName: 'GulabiDupatta',
  tagline:
    'Karachi ki apni handmade baby clothes boutique. Haath se bana, dil se diya.',
  phone: '0345-2667310',
  whatsappNumber: '923452667310',
  email: 'muhammadbehjat369@gmail.com',
  location: 'Karachi, Pakistan',
  paymentSummary: 'Cash on Delivery · EasyPaisa · JazzCash · Bank Transfer',
  copyrightText: 'GulabiDupatta · Handmade Babywear Karachi',
};

export function StoreProvider({children}: {children: ReactNode}) {
  const {user} = useAuth();
  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [siteSettings, setSiteSettings] = useState<SiteSettings>(
    DEFAULT_SITE_SETTINGS,
  );
  const [loadingProducts, setLoadingProducts] = useState(true);
  const [activeFilter, setActiveFilter] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [sortBy, setSortBy] = useState('default');

  const [cart, setCart] = useState<CartItem[]>(() => {
    try {
      const raw = localStorage.getItem(CART_STORAGE_KEY);
      return raw ? (JSON.parse(raw) as CartItem[]) : [];
    } catch {
      return [];
    }
  });

  const [wishlist, setWishlist] = useState<number[]>(() => {
    try {
      const raw = localStorage.getItem(WISH_STORAGE_KEY);
      return raw ? (JSON.parse(raw) as number[]) : [];
    } catch {
      return [];
    }
  });

  const [recentGuestOrders, setRecentGuestOrders] = useState<Order[]>(() => {
    try {
      const raw = localStorage.getItem(GUEST_ORDERS_KEY);
      return raw ? (JSON.parse(raw) as Order[]) : [];
    } catch {
      return [];
    }
  });

  const [cartOpen, setCartOpen] = useState(false);
  const [checkoutOpen, setCheckoutOpen] = useState(false);
  const [ordersModalOpen, setOrdersModalOpen] = useState(false);
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [selectedSizes, setSelectedSizes] = useState<Record<number, string>>({});
  const [toasts, setToasts] = useState<ToastItem[]>([]);

  const dismissToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const notify = useCallback(
    (message: string, tone: 'info' | 'success' | 'error' = 'info') => {
      const id = `${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
      setToasts((prev) => [...prev.slice(-3), {id, message, tone}]);
      setTimeout(() => {
        setToasts((prev) => prev.filter((t) => t.id !== id));
      }, 3400);
    },
    [],
  );

  const refreshProducts = useCallback(async () => {
    setLoadingProducts(true);
    try {
      const res = await apiRequest<{products: Product[]; categories: Category[]}>(
        '/api/products',
      );
      setProducts(res.products);
      setCategories(res.categories);
    } catch {
      notify('Could not load products from server.', 'error');
    } finally {
      setLoadingProducts(false);
    }
  }, [notify]);

  const refreshSettings = useCallback(async () => {
    try {
      const res = await apiRequest<{settings: SiteSettings}>('/api/settings');
      if (res.settings) {
        setSiteSettings(res.settings);
      }
    } catch {
      // Keep default settings if unreachable
    }
  }, []);

  useEffect(() => {
    void refreshProducts();
    void refreshSettings();
  }, [refreshProducts, refreshSettings]);

  useEffect(() => {
    localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(cart));
  }, [cart]);

  useEffect(() => {
    if (user?.role === 'customer') {
      setWishlist(user.wishlist || []);
    } else {
      localStorage.setItem(WISH_STORAGE_KEY, JSON.stringify(wishlist));
    }
  }, [user, wishlist]);

  useEffect(() => {
    localStorage.setItem(GUEST_ORDERS_KEY, JSON.stringify(recentGuestOrders));
  }, [recentGuestOrders]);

  const selectSize = useCallback((pid: number, size: string) => {
    setSelectedSizes((prev) => ({...prev, [pid]: size}));
  }, []);

  const addToCart = useCallback(
    (product: Product, size?: string, qty = 1, color = '') => {
      if (product.stock <= 0) {
        notify(`${product.name} is currently out of stock.`, 'error');
        return;
      }
      const chosenSize = size || selectedSizes[product.id] || product.sizes[0] || '2Y';
      const chosenColor = color || product.colors[0] || '';
      const key = `${product.id}_${chosenSize}`;
      setCart((prev) => {
        const existing = prev.find((item) => item.key === key);
        if (existing) {
          const nextQty = Math.min(product.stock, existing.qty + qty);
          return prev.map((item) =>
            item.key === key ? {...item, qty: nextQty} : item,
          );
        }
        return [
          ...prev,
          {
            key,
            pid: product.id,
            name: product.name,
            size: chosenSize,
            color: chosenColor,
            qty: Math.min(product.stock, qty),
            price: product.price,
            imageUrl: product.imageUrl,
            bg: product.bg,
          },
        ];
      });
      notify(`${product.name} (${chosenSize}) added to your bag.`, 'success');
    },
    [notify, selectedSizes],
  );

  const removeFromCart = useCallback((key: string) => {
    setCart((prev) => prev.filter((item) => item.key !== key));
  }, []);

  const changeCartQty = useCallback((key: string, delta: number) => {
    setCart((prev) =>
      prev
        .map((item) =>
          item.key === key ? {...item, qty: item.qty + delta} : item,
        )
        .filter((item) => item.qty > 0),
    );
  }, []);

  const clearCart = useCallback(() => {
    setCart([]);
  }, []);

  const toggleWishlist = useCallback(
    async (pid: number) => {
      if (user?.role === 'customer') {
        try {
          const res = await apiRequest<{wishlist: number[]; added: boolean}>(
            '/api/wishlist/toggle',
            {
              method: 'POST',
              body: JSON.stringify({productId: pid}),
            },
          );
          setWishlist(res.wishlist);
          notify(
            res.added ? 'Saved to your wishlist.' : 'Removed from wishlist.',
            res.added ? 'success' : 'info',
          );
        } catch {
          notify('Could not update wishlist.', 'error');
        }
        return;
      }

      setWishlist((prev) => {
        const exists = prev.includes(pid);
        const next = exists ? prev.filter((id) => id !== pid) : [...prev, pid];
        notify(
          exists ? 'Removed from wishlist.' : 'Saved to your wishlist.',
          exists ? 'info' : 'success',
        );
        return next;
      });
    },
    [notify, user],
  );

  const saveGuestOrder = useCallback((order: Order) => {
    setRecentGuestOrders((prev) => [order, ...prev.filter((o) => o.id !== order.id)]);
  }, []);

  return (
    <StoreContext.Provider
      value={{
        products,
        categories,
        siteSettings,
        refreshSettings,
        loadingProducts,
        activeFilter,
        setActiveFilter,
        searchQuery,
        setSearchQuery,
        sortBy,
        setSortBy,
        cart,
        wishlist,
        cartOpen,
        setCartOpen,
        checkoutOpen,
        setCheckoutOpen,
        ordersModalOpen,
        setOrdersModalOpen,
        selectedProduct,
        setSelectedProduct,
        selectedSizes,
        selectSize,
        addToCart,
        removeFromCart,
        changeCartQty,
        clearCart,
        toggleWishlist,
        refreshProducts,
        recentGuestOrders,
        saveGuestOrder,
        toasts,
        notify,
        dismissToast,
      }}
    >
      {children}
    </StoreContext.Provider>
  );
}

export function useStore(): StoreContextValue {
  const ctx = useContext(StoreContext);
  if (!ctx) {
    throw new Error('useStore must be used inside StoreProvider');
  }
  return ctx;
}
