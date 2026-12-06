import {
  ArrowLeft,
  LayoutDashboard,
  LogOut,
  MessageCircle,
  Package,
  Pencil,
  Plus,
  Scissors,
  Settings,
  ShoppingBag,
  Trash2,
  Users,
} from 'lucide-react';
import {useCallback, useEffect, useState, type FormEvent} from 'react';
import {useAuth} from '../context/AuthContext';
import {useStore} from '../context/StoreContext';
import {apiRequest} from '../lib/api';
import {buildWhatsAppUrl} from '../lib/whatsapp';
import type {
  AdminCustomerRow,
  AdminOverviewStats,
  CustomOrder,
  CustomOrderStatus,
  Order,
  OrderStatus,
  Product,
  SiteSettings,
  SubscriberRow,
} from '../types';

interface AdminPanelProps {
  onBackToStore: () => void;
}

type AdminSection =
  | 'overview'
  | 'orders'
  | 'custom'
  | 'products'
  | 'customers'
  | 'settings';

const ORDER_STATUSES: OrderStatus[] = [
  'Processing',
  'Confirmed',
  'Stitching',
  'Shipped',
  'Delivered',
  'Cancelled',
];

const CUSTOM_STATUSES: CustomOrderStatus[] = [
  'Pending Review',
  'Quoted',
  'In Stitching',
  'Ready',
  'Delivered',
  'Cancelled',
];

const CATEGORY_OPTIONS = [
  {id: 'frock', label: 'Frocks'},
  {id: 'jhabla', label: 'Jhablay'},
  {id: 'shalwar', label: 'Shalwar Kameez'},
  {id: 'sharara', label: 'Sharara Set'},
  {id: 'ghaghra', label: 'Ghaghra Choli'},
  {id: 'kurta', label: 'Kurta Shalwar'},
];

export function AdminPanel({onBackToStore}: AdminPanelProps) {
  const {user, logout} = useAuth();
  const {products, refreshProducts, notify, siteSettings, refreshSettings} =
    useStore();

  const [section, setSection] = useState<AdminSection>('overview');
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState<AdminOverviewStats | null>(null);
  const [lowStockProducts, setLowStockProducts] = useState<Product[]>([]);
  const [orders, setOrders] = useState<Order[]>([]);
  const [customOrders, setCustomOrders] = useState<CustomOrder[]>([]);
  const [customers, setCustomers] = useState<AdminCustomerRow[]>([]);
  const [subscribers, setSubscribers] = useState<SubscriberRow[]>([]);

  const [orderFilter, setOrderFilter] = useState('all');
  const [orderSearch, setOrderSearch] = useState('');

  // Custom order inline editing state
  const [customDrafts, setCustomDrafts] = useState<
    Record<string, {status: CustomOrderStatus; quotedPrice: string; adminNotes: string}>
  >({});

  // Product form modal state
  const [productFormOpen, setProductFormOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [pName, setPName] = useState('');
  const [pCat, setPCat] = useState('frock');
  const [pPrice, setPPrice] = useState('');
  const [pOld, setPOld] = useState('');
  const [pStock, setPStock] = useState('10');
  const [pBadge, setPBadge] = useState('');
  const [pBg, setPBg] = useState('bg-rose');
  const [pImageUrl, setPImageUrl] = useState('');
  const [pSizes, setPSizes] = useState('1Y, 2Y, 3Y, 4Y, 5Y');
  const [pIsNew, setPIsNew] = useState(true);
  const [pDesc, setPDesc] = useState('');
  const [savingProduct, setSavingProduct] = useState(false);

  // Footer & Site Settings state
  const [settingsForm, setSettingsForm] = useState<SiteSettings>(siteSettings);
  const [savingSettings, setSavingSettings] = useState(false);

  useEffect(() => {
    setSettingsForm(siteSettings);
  }, [siteSettings]);

  const loadAdminData = useCallback(async () => {
    setLoading(true);
    try {
      const [overviewRes, ordersRes, customRes] = await Promise.all([
        apiRequest<{
          stats: AdminOverviewStats;
          lowStockProducts: Product[];
          customers: AdminCustomerRow[];
          subscribers: SubscriberRow[];
        }>('/api/admin/overview'),
        apiRequest<{orders: Order[]}>('/api/admin/orders'),
        apiRequest<{customOrders: CustomOrder[]}>('/api/admin/custom-orders'),
      ]);
      setStats(overviewRes.stats);
      setLowStockProducts(overviewRes.lowStockProducts);
      setCustomers(overviewRes.customers);
      setSubscribers(overviewRes.subscribers);
      setOrders(ordersRes.orders);
      setCustomOrders(customRes.customOrders);

      const drafts: Record<
        string,
        {status: CustomOrderStatus; quotedPrice: string; adminNotes: string}
      > = {};
      customRes.customOrders.forEach((c) => {
        drafts[c.id] = {
          status: c.status,
          quotedPrice: c.quotedPrice !== null ? String(c.quotedPrice) : '',
          adminNotes: c.adminNotes || '',
        };
      });
      setCustomDrafts(drafts);
    } catch (err) {
      notify(
        err instanceof Error ? err.message : 'Failed to load admin data.',
        'error',
      );
    } finally {
      setLoading(false);
    }
  }, [notify]);

  useEffect(() => {
    void loadAdminData();
  }, [loadAdminData]);

  const handleOrderStatusChange = async (orderId: string, status: OrderStatus) => {
    try {
      const res = await apiRequest<{order: Order}>(`/api/admin/orders/${orderId}`, {
        method: 'PATCH',
        body: JSON.stringify({status}),
      });
      setOrders((prev) => prev.map((o) => (o.id === orderId ? res.order : o)));
      notify(`Order #${orderId} updated to ${status}.`, 'success');
      void loadAdminData();
    } catch (err) {
      notify(err instanceof Error ? err.message : 'Update failed.', 'error');
    }
  };

  const handleCustomOrderSave = async (id: string) => {
    const draft = customDrafts[id];
    if (!draft) return;
    try {
      const res = await apiRequest<{customOrder: CustomOrder}>(
        `/api/admin/custom-orders/${id}`,
        {
          method: 'PATCH',
          body: JSON.stringify({
            status: draft.status,
            quotedPrice: draft.quotedPrice === '' ? null : Number(draft.quotedPrice),
            adminNotes: draft.adminNotes,
          }),
        },
      );
      setCustomOrders((prev) =>
        prev.map((c) => (c.id === id ? res.customOrder : c)),
      );
      notify(`Custom order #${id} saved.`, 'success');
    } catch (err) {
      notify(err instanceof Error ? err.message : 'Failed to update custom order.', 'error');
    }
  };

  const openNewProductForm = () => {
    setEditingProduct(null);
    setPName('');
    setPCat('frock');
    setPPrice('');
    setPOld('');
    setPStock('10');
    setPBadge('');
    setPBg('bg-rose');
    setPImageUrl('');
    setPSizes('1Y, 2Y, 3Y, 4Y, 5Y');
    setPIsNew(true);
    setPDesc('');
    setProductFormOpen(true);
  };

  const openEditProductForm = (p: Product) => {
    setEditingProduct(p);
    setPName(p.name);
    setPCat(p.cat);
    setPPrice(String(p.price));
    setPOld(p.old !== null ? String(p.old) : '');
    setPStock(String(p.stock));
    setPBadge(p.badge || '');
    setPBg(p.bg || 'bg-rose');
    setPImageUrl(p.imageUrl || '');
    setPSizes(p.sizes.join(', '));
    setPIsNew(p.isNew);
    setPDesc(p.desc);
    setProductFormOpen(true);
  };

  const handleSaveProduct = async (e: FormEvent) => {
    e.preventDefault();
    setSavingProduct(true);
    const payload = {
      name: pName.trim(),
      cat: pCat,
      price: Number(pPrice),
      old: pOld.trim() ? Number(pOld) : null,
      stock: Number(pStock),
      badge: pBadge.trim(),
      bg: pBg,
      imageUrl: pImageUrl.trim() || null,
      sizes: pSizes
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean),
      isNew: pIsNew,
      desc: pDesc.trim(),
    };

    try {
      if (editingProduct) {
        await apiRequest(`/api/admin/products/${editingProduct.id}`, {
          method: 'PUT',
          body: JSON.stringify(payload),
        });
        notify(`Updated "${payload.name}".`, 'success');
      } else {
        await apiRequest('/api/admin/products', {
          method: 'POST',
          body: JSON.stringify(payload),
        });
        notify(`Added "${payload.name}" to catalog.`, 'success');
      }
      setProductFormOpen(false);
      await refreshProducts();
      await loadAdminData();
    } catch (err) {
      notify(err instanceof Error ? err.message : 'Failed to save product.', 'error');
    } finally {
      setSavingProduct(false);
    }
  };

  const handleDeleteProduct = async (p: Product) => {
    try {
      await apiRequest(`/api/admin/products/${p.id}`, {method: 'DELETE'});
      notify(`Deleted "${p.name}".`, 'info');
      await refreshProducts();
      await loadAdminData();
    } catch (err) {
      notify(err instanceof Error ? err.message : 'Failed to delete product.', 'error');
    }
  };

  const filteredOrders = orders.filter((o) => {
    if (orderFilter !== 'all' && o.status !== orderFilter) return false;
    const q = orderSearch.trim().toLowerCase();
    if (!q) return true;
    return (
      o.id.toLowerCase().includes(q) ||
      o.name.toLowerCase().includes(q) ||
      o.phone.toLowerCase().includes(q) ||
      o.city.toLowerCase().includes(q)
    );
  });

  const handleSaveSettings = async (e: FormEvent) => {
    e.preventDefault();
    setSavingSettings(true);
    try {
      const res = await apiRequest<{settings: SiteSettings}>(
        '/api/admin/settings',
        {
          method: 'PUT',
          body: JSON.stringify(settingsForm),
        },
      );
      setSettingsForm(res.settings);
      await refreshSettings();
      notify('Footer & contact settings saved.', 'success');
    } catch (err) {
      notify(
        err instanceof Error ? err.message : 'Failed to save footer settings.',
        'error',
      );
    } finally {
      setSavingSettings(false);
    }
  };

  const navItems: {id: AdminSection; label: string; icon: typeof LayoutDashboard}[] = [
    {id: 'overview', label: 'Overview', icon: LayoutDashboard},
    {id: 'orders', label: 'Orders', icon: ShoppingBag},
    {id: 'custom', label: 'Custom Designs', icon: Scissors},
    {id: 'products', label: 'Products', icon: Package},
    {id: 'customers', label: 'Customers', icon: Users},
    {id: 'settings', label: 'Footer & Contact', icon: Settings},
  ];

  const sectionLabels: Record<AdminSection, string> = {
    overview: 'Overview',
    orders: 'Orders Management',
    custom: 'Custom Stitching Requests',
    products: 'Products & Inventory',
    customers: 'Customers & Subscribers',
    settings: 'Footer & Contact Settings',
  };

  return (
    <div className="min-h-screen bg-[#F7F3F0] text-[#261717] flex flex-col lg:flex-row">
      {/* Sidebar */}
      <aside className="lg:w-64 bg-white border-b lg:border-b-0 lg:border-r border-[#E6DAD3] flex flex-col shrink-0">
        <div className="px-5 py-4 border-b border-[#E6DAD3] flex items-center justify-between">
          <div>
            <div className="font-display text-lg font-bold text-[#A82E58]">
              {siteSettings.brandName}
            </div>
            <div className="text-xs text-[#7A6161]">Admin Workspace</div>
          </div>
        </div>

        <nav className="p-3 flex lg:flex-col gap-1 overflow-x-auto">
          {navItems.map((item) => {
            const Icon = item.icon;
            const active = section === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setSection(item.id)}
                className={`flex items-center gap-2.5 px-3.5 py-2.5 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  active
                    ? 'bg-[#261717] text-white'
                    : 'text-[#5E4747] hover:bg-[#F6EFEA] hover:text-[#261717]'
                }`}
              >
                <Icon className="w-4 h-4" />
                <span>{item.label}</span>
              </button>
            );
          })}
        </nav>

        <div className="hidden lg:block mt-auto p-4 border-t border-[#E6DAD3] space-y-2">
          <div className="text-xs text-[#6B5454] truncate">
            Signed in as <strong className="text-[#261717]">{user?.email}</strong>
          </div>
          <button
            type="button"
            onClick={onBackToStore}
            className="w-full inline-flex items-center justify-center gap-2 px-3 py-2 rounded-lg border border-[#DFCFC7] text-xs font-semibold text-[#261717] hover:bg-[#F6EFEA] cursor-pointer"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            Back to Storefront
          </button>
          <button
            type="button"
            onClick={() => {
              logout();
              onBackToStore();
            }}
            className="w-full inline-flex items-center justify-center gap-2 px-3 py-2 rounded-lg text-xs font-semibold text-[#A82E58] hover:bg-[#FFF0F5] cursor-pointer"
          >
            <LogOut className="w-3.5 h-3.5" />
            Sign Out
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <div className="flex-1 min-w-0 flex flex-col">
        {/* Top Breadcrumb Bar */}
        <header className="bg-white border-b border-[#E6DAD3] px-6 py-3.5 flex items-center justify-between gap-4">
          <div className="text-sm font-medium text-[#6B5454] truncate">
            Admin Studio /{' '}
            <span className="font-semibold text-[#261717]">
              {sectionLabels[section]}
            </span>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={openNewProductForm}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-[#A82E58] text-white text-xs font-semibold hover:bg-[#8E2449] whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" />
              Add Dress
            </button>
            <button
              type="button"
              onClick={onBackToStore}
              className="lg:hidden px-3 py-2 rounded-lg border border-[#DFCFC7] text-xs font-semibold text-[#261717] whitespace-nowrap shrink-0 cursor-pointer"
            >
              Storefront
            </button>
          </div>
        </header>

        <main className="p-6 space-y-6 max-w-6xl w-full">
          {loading && !stats ? (
            <div className="bg-white rounded-xl border border-[#E6DAD3] p-8 text-sm text-[#6B5454]">
              Loading studio dashboard...
            </div>
          ) : (
            <>
              {/* OVERVIEW */}
              {section === 'overview' && stats && (
                <div className="space-y-6">
                  <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                    <div className="bg-white rounded-xl border border-[#E6DAD3] p-5">
                      <div className="text-xs text-[#6B5454]">Total Revenue</div>
                      <div className="font-display text-2xl font-bold text-[#261717] mt-1 tabular-nums">
                        Rs {stats.totalRevenue.toLocaleString()}
                      </div>
                    </div>
                    <div className="bg-white rounded-xl border border-[#E6DAD3] p-5">
                      <div className="text-xs text-[#6B5454]">Total Orders</div>
                      <div className="font-display text-2xl font-bold text-[#261717] mt-1 tabular-nums">
                        {stats.totalOrders}{' '}
                        <span className="text-xs font-sans font-normal text-[#A82E58]">
                          ({stats.pendingOrders} active)
                        </span>
                      </div>
                    </div>
                    <div className="bg-white rounded-xl border border-[#E6DAD3] p-5">
                      <div className="text-xs text-[#6B5454]">Custom Designs</div>
                      <div className="font-display text-2xl font-bold text-[#261717] mt-1 tabular-nums">
                        {stats.customOrdersCount}{' '}
                        <span className="text-xs font-sans font-normal text-[#1B6B46]">
                          ({stats.pendingCustomOrders} open)
                        </span>
                      </div>
                    </div>
                    <div className="bg-white rounded-xl border border-[#E6DAD3] p-5">
                      <div className="text-xs text-[#6B5454]">
                        Catalog & Customers
                      </div>
                      <div className="font-display text-2xl font-bold text-[#261717] mt-1 tabular-nums">
                        {stats.totalProducts} dresses · {stats.customersCount} users
                      </div>
                    </div>
                  </div>

                  {/* Low Stock Alerts */}
                  <div className="bg-white rounded-xl border border-[#E6DAD3] overflow-hidden">
                    <div className="px-5 py-4 border-b border-[#E6DAD3] flex items-center justify-between">
                      <h2 className="text-sm font-bold text-[#261717]">
                        Low Stock Dresses (5 or fewer left)
                      </h2>
                      <button
                        type="button"
                        onClick={() => setSection('products')}
                        className="text-xs font-semibold text-[#A82E58] hover:underline cursor-pointer"
                      >
                        Manage Inventory
                      </button>
                    </div>
                    {lowStockProducts.length === 0 ? (
                      <p className="p-5 text-xs text-[#6B5454]">
                        All dresses have healthy stock levels.
                      </p>
                    ) : (
                      <div className="overflow-x-auto">
                        <table className="w-full text-left text-xs">
                          <thead className="bg-[#FAF6F3] text-[#6B5454] border-b border-[#E6DAD3]">
                            <tr>
                              <th className="py-2.5 px-5 font-semibold">Dress</th>
                              <th className="py-2.5 px-4 font-semibold">Category</th>
                              <th className="py-2.5 px-4 font-semibold text-right">
                                Price
                              </th>
                              <th className="py-2.5 px-5 font-semibold text-right">
                                Remaining
                              </th>
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-[#F1E8E2]">
                            {lowStockProducts.map((p) => (
                              <tr key={p.id} className="hover:bg-[#FAF6F3]">
                                <td className="py-2.5 px-5 font-semibold text-[#261717]">
                                  {p.name}
                                </td>
                                <td className="py-2.5 px-4 text-[#5E4747]">
                                  {p.cat}
                                </td>
                                <td className="py-2.5 px-4 text-right tabular-nums">
                                  Rs {p.price.toLocaleString()}
                                </td>
                                <td className="py-2.5 px-5 text-right tabular-nums font-bold text-[#A82E58]">
                                  {p.stock}
                                </td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    )}
                  </div>

                  {/* Recent Orders */}
                  <div className="bg-white rounded-xl border border-[#E6DAD3] overflow-hidden">
                    <div className="px-5 py-4 border-b border-[#E6DAD3] flex items-center justify-between">
                      <h2 className="text-sm font-bold text-[#261717]">
                        Recent Orders
                      </h2>
                      <button
                        type="button"
                        onClick={() => setSection('orders')}
                        className="text-xs font-semibold text-[#A82E58] hover:underline cursor-pointer"
                      >
                        View All Orders
                      </button>
                    </div>
                    {orders.length === 0 ? (
                      <p className="p-5 text-xs text-[#6B5454]">
                        No customer orders placed yet.
                      </p>
                    ) : (
                      <div className="overflow-x-auto">
                        <table className="w-full text-left text-xs">
                          <thead className="bg-[#FAF6F3] text-[#6B5454] border-b border-[#E6DAD3]">
                            <tr>
                              <th className="py-2.5 px-5 font-semibold">Order ID</th>
                              <th className="py-2.5 px-4 font-semibold">Customer</th>
                              <th className="py-2.5 px-4 font-semibold">City</th>
                              <th className="py-2.5 px-4 font-semibold">Status</th>
                              <th className="py-2.5 px-5 font-semibold text-right">
                                Total
                              </th>
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-[#F1E8E2]">
                            {orders.slice(0, 5).map((o) => (
                              <tr key={o.id} className="hover:bg-[#FAF6F3]">
                                <td className="py-2.5 px-5 font-bold tabular-nums">
                                  #{o.id}
                                </td>
                                <td className="py-2.5 px-4">{o.name}</td>
                                <td className="py-2.5 px-4 text-[#5E4747]">
                                  {o.city}
                                </td>
                                <td className="py-2.5 px-4 font-semibold text-[#A82E58]">
                                  {o.status}
                                </td>
                                <td className="py-2.5 px-5 text-right tabular-nums font-bold">
                                  Rs {o.total.toLocaleString()}
                                </td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    )}
                  </div>
                </div>
              )}

              {/* ORDERS MANAGEMENT */}
              {section === 'orders' && (
                <div className="space-y-4">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div className="flex flex-wrap gap-1.5 p-1 bg-[#ECE2DC] rounded-lg">
                      {['all', ...ORDER_STATUSES].map((st) => (
                        <button
                          key={st}
                          type="button"
                          onClick={() => setOrderFilter(st)}
                          className={`px-3 py-1.5 rounded-md text-xs font-semibold cursor-pointer ${
                            orderFilter === st
                              ? 'bg-white text-[#261717]'
                              : 'text-[#5E4747]'
                          }`}
                        >
                          {st === 'all' ? 'All' : st}
                        </button>
                      ))}
                    </div>
                    <input
                      type="text"
                      value={orderSearch}
                      onChange={(e) => setOrderSearch(e.target.value)}
                      placeholder="Search Order ID, name, phone..."
                      className="px-3.5 py-2 rounded-lg border border-[#DFCFC7] bg-white text-xs w-64"
                    />
                  </div>

                  {filteredOrders.length === 0 ? (
                    <div className="bg-white rounded-xl border border-[#E6DAD3] p-8 text-center text-sm text-[#6B5454]">
                      No orders match this filter.
                    </div>
                  ) : (
                    <div className="space-y-3">
                      {filteredOrders.map((o) => (
                        <div
                          key={o.id}
                          className="bg-white rounded-xl border border-[#E6DAD3] p-5 space-y-3"
                        >
                          <div className="flex flex-wrap items-center justify-between gap-3">
                            <div>
                              <span className="font-bold text-sm tabular-nums">
                                Order #{o.id}
                              </span>
                              <span className="text-xs text-[#6B5454] ml-2">
                                {o.date} · {o.payment}
                              </span>
                            </div>

                            <div className="flex items-center gap-2">
                              <select
                                value={o.status}
                                onChange={(e) =>
                                  void handleOrderStatusChange(
                                    o.id,
                                    e.target.value as OrderStatus,
                                  )
                                }
                                className="px-3 py-1.5 rounded-lg border border-[#DFCFC7] bg-[#FAF6F3] text-xs font-semibold cursor-pointer"
                              >
                                {ORDER_STATUSES.map((st) => (
                                  <option key={st} value={st}>
                                    {st}
                                  </option>
                                ))}
                              </select>
                              <a
                                href={buildWhatsAppUrl(
                                  `Assalam o Alaikum ${o.name}! Your GulabiDupatta order #${o.id} status is now: *${o.status}*.`,
                                  siteSettings.whatsappNumber,
                                )}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-[#EDF7F2] text-[#1B6B46] text-xs font-semibold"
                              >
                                <MessageCircle className="w-3.5 h-3.5" />
                                Notify
                              </a>
                            </div>
                          </div>

                          <div className="grid sm:grid-cols-2 gap-4 text-xs text-[#5E4747] pt-2 border-t border-[#F1E8E2]">
                            <div>
                              <div className="font-semibold text-[#261717]">
                                {o.name} ({o.phone})
                              </div>
                              <div className="mt-0.5">
                                {o.address}, {o.city}
                              </div>
                              {o.email && <div className="mt-0.5">{o.email}</div>}
                            </div>

                            <div className="space-y-1">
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
                              <div className="pt-1 border-t border-[#F1E8E2] flex justify-between font-bold text-[#261717]">
                                <span>Total</span>
                                <span className="tabular-nums">
                                  Rs {o.total.toLocaleString()}
                                </span>
                              </div>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}

              {/* CUSTOM DESIGNS */}
              {section === 'custom' && (
                <div className="space-y-4">
                  {customOrders.length === 0 ? (
                    <div className="bg-white rounded-xl border border-[#E6DAD3] p-8 text-center text-sm text-[#6B5454]">
                      No custom design requests submitted yet.
                    </div>
                  ) : (
                    customOrders.map((c) => {
                      const draft = customDrafts[c.id] || {
                        status: c.status,
                        quotedPrice:
                          c.quotedPrice !== null ? String(c.quotedPrice) : '',
                        adminNotes: c.adminNotes || '',
                      };
                      return (
                        <div
                          key={c.id}
                          className="bg-white rounded-xl border border-[#E6DAD3] p-5 space-y-4"
                        >
                          <div className="flex flex-wrap items-start justify-between gap-3">
                            <div>
                              <div className="font-bold text-sm text-[#261717]">
                                #{c.id} · {c.type} ({c.size})
                              </div>
                              <div className="text-xs text-[#6B5454] mt-0.5">
                                {c.name} · {c.phone} · {c.city} · Budget: {c.budget}
                              </div>
                            </div>
                            <a
                              href={buildWhatsAppUrl(
                                `Assalam o Alaikum ${c.name}! Regarding your custom ${c.type} (${c.size}) request #${c.id} at GulabiDupatta...`,
                                siteSettings.whatsappNumber,
                              )}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#EDF7F2] text-[#1B6B46] text-xs font-semibold"
                            >
                              <MessageCircle className="w-3.5 h-3.5" />
                              WhatsApp Customer
                            </a>
                          </div>

                          <div className="text-xs text-[#261717] bg-[#FAF6F3] p-3.5 rounded-lg space-y-1">
                            <div>
                              <strong>Colors:</strong> {c.color}
                            </div>
                            <div>
                              <strong>Design Details:</strong> {c.desc}
                            </div>
                            {c.imgurl && (
                              <div>
                                <strong>Reference Link:</strong>{' '}
                                <a
                                  href={c.imgurl}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="text-[#A82E58] underline"
                                >
                                  View Reference
                                </a>
                              </div>
                            )}
                          </div>

                          <div className="grid sm:grid-cols-4 gap-3 items-end">
                            <div>
                              <label className="block text-[11px] font-medium text-[#6B5454] mb-1">
                                Status
                              </label>
                              <select
                                value={draft.status}
                                onChange={(e) =>
                                  setCustomDrafts((prev) => ({
                                    ...prev,
                                    [c.id]: {
                                      ...draft,
                                      status: e.target.value as CustomOrderStatus,
                                    },
                                  }))
                                }
                                className="w-full px-3 py-2 rounded-lg border border-[#DFCFC7] text-xs font-semibold"
                              >
                                {CUSTOM_STATUSES.map((st) => (
                                  <option key={st} value={st}>
                                    {st}
                                  </option>
                                ))}
                              </select>
                            </div>
                            <div>
                              <label className="block text-[11px] font-medium text-[#6B5454] mb-1">
                                Quoted Price (PKR)
                              </label>
                              <input
                                type="number"
                                min={0}
                                value={draft.quotedPrice}
                                onChange={(e) =>
                                  setCustomDrafts((prev) => ({
                                    ...prev,
                                    [c.id]: {
                                      ...draft,
                                      quotedPrice: e.target.value,
                                    },
                                  }))
                                }
                                placeholder="e.g. 2400"
                                className="w-full px-3 py-2 rounded-lg border border-[#DFCFC7] text-xs tabular-nums"
                              />
                            </div>
                            <div>
                              <label className="block text-[11px] font-medium text-[#6B5454] mb-1">
                                Studio Note
                              </label>
                              <input
                                type="text"
                                value={draft.adminNotes}
                                onChange={(e) =>
                                  setCustomDrafts((prev) => ({
                                    ...prev,
                                    [c.id]: {
                                      ...draft,
                                      adminNotes: e.target.value,
                                    },
                                  }))
                                }
                                placeholder="Delivery timeline, fabric note..."
                                className="w-full px-3 py-2 rounded-lg border border-[#DFCFC7] text-xs"
                              />
                            </div>
                            <button
                              type="button"
                              onClick={() => void handleCustomOrderSave(c.id)}
                              className="py-2 px-4 rounded-lg bg-[#261717] text-white text-xs font-semibold hover:bg-[#3B2525] cursor-pointer"
                            >
                              Save Update
                            </button>
                          </div>
                        </div>
                      );
                    })
                  )}
                </div>
              )}

              {/* PRODUCTS MANAGEMENT */}
              {section === 'products' && (
                <div className="bg-white rounded-xl border border-[#E6DAD3] overflow-hidden">
                  <div className="px-5 py-4 border-b border-[#E6DAD3] flex items-center justify-between">
                    <h2 className="text-sm font-bold text-[#261717]">
                      Catalog ({products.length} Dresses)
                    </h2>
                    <button
                      type="button"
                      onClick={openNewProductForm}
                      className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-[#A82E58] text-white text-xs font-semibold cursor-pointer"
                    >
                      <Plus className="w-3.5 h-3.5" />
                      Add New Dress
                    </button>
                  </div>
                  <div className="overflow-x-auto">
                    <table className="w-full text-left text-xs">
                      <thead className="bg-[#FAF6F3] text-[#6B5454] border-b border-[#E6DAD3]">
                        <tr>
                          <th className="py-3 px-5 font-semibold">Dress Name</th>
                          <th className="py-3 px-4 font-semibold">Category</th>
                          <th className="py-3 px-4 font-semibold text-right">
                            Price
                          </th>
                          <th className="py-3 px-4 font-semibold text-right">
                            Stock
                          </th>
                          <th className="py-3 px-5 font-semibold text-right">
                            Actions
                          </th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-[#F1E8E2]">
                        {products.map((p) => (
                          <tr key={p.id} className="hover:bg-[#FAF6F3]">
                            <td className="py-3 px-5 font-semibold text-[#261717]">
                              {p.name}
                              {p.badge && (
                                <span className="ml-2 text-[11px] font-normal text-[#A82E58]">
                                  · {p.badge}
                                </span>
                              )}
                            </td>
                            <td className="py-3 px-4 text-[#5E4747]">{p.cat}</td>
                            <td className="py-3 px-4 text-right tabular-nums font-medium">
                              Rs {p.price.toLocaleString()}
                              {p.old && (
                                <span className="ml-1.5 text-[#8D7676] line-through">
                                  Rs {p.old.toLocaleString()}
                                </span>
                              )}
                            </td>
                            <td
                              className={`py-3 px-4 text-right tabular-nums font-semibold ${
                                p.stock <= 5 ? 'text-[#A82E58]' : 'text-[#261717]'
                              }`}
                            >
                              {p.stock}
                            </td>
                            <td className="py-3 px-5 text-right">
                              <div className="inline-flex items-center gap-2">
                                <button
                                  type="button"
                                  onClick={() => openEditProductForm(p)}
                                  aria-label={`Edit ${p.name}`}
                                  className="p-1.5 rounded border border-[#DFCFC7] text-[#5E4747] hover:text-[#261717] cursor-pointer"
                                >
                                  <Pencil className="w-3.5 h-3.5" />
                                </button>
                                <button
                                  type="button"
                                  onClick={() => void handleDeleteProduct(p)}
                                  aria-label={`Delete ${p.name}`}
                                  className="p-1.5 rounded border border-[#DFCFC7] text-[#A82E58] hover:bg-[#FFF0F5] cursor-pointer"
                                >
                                  <Trash2 className="w-3.5 h-3.5" />
                                </button>
                              </div>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}

              {/* CUSTOMERS & SUBSCRIBERS */}
              {section === 'customers' && (
                <div className="space-y-6">
                  <div className="bg-white rounded-xl border border-[#E6DAD3] overflow-hidden">
                    <div className="px-5 py-4 border-b border-[#E6DAD3]">
                      <h2 className="text-sm font-bold text-[#261717]">
                        Registered Customers ({customers.length})
                      </h2>
                    </div>
                    {customers.length === 0 ? (
                      <p className="p-5 text-xs text-[#6B5454]">
                        No customers have registered accounts yet.
                      </p>
                    ) : (
                      <div className="overflow-x-auto">
                        <table className="w-full text-left text-xs">
                          <thead className="bg-[#FAF6F3] text-[#6B5454] border-b border-[#E6DAD3]">
                            <tr>
                              <th className="py-2.5 px-5 font-semibold">Name</th>
                              <th className="py-2.5 px-4 font-semibold">Email</th>
                              <th className="py-2.5 px-4 font-semibold">Phone</th>
                              <th className="py-2.5 px-4 font-semibold">City</th>
                              <th className="py-2.5 px-5 font-semibold text-right">
                                Orders
                              </th>
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-[#F1E8E2]">
                            {customers.map((c) => (
                              <tr key={c.id} className="hover:bg-[#FAF6F3]">
                                <td className="py-2.5 px-5 font-semibold">
                                  {c.name}
                                </td>
                                <td className="py-2.5 px-4 text-[#5E4747]">
                                  {c.email}
                                </td>
                                <td className="py-2.5 px-4 tabular-nums">
                                  {c.phone}
                                </td>
                                <td className="py-2.5 px-4">{c.city}</td>
                                <td className="py-2.5 px-5 text-right tabular-nums font-semibold">
                                  {c.ordersCount}
                                </td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    )}
                  </div>

                  <div className="bg-white rounded-xl border border-[#E6DAD3] overflow-hidden">
                    <div className="px-5 py-4 border-b border-[#E6DAD3]">
                      <h2 className="text-sm font-bold text-[#261717]">
                        Newsletter Subscribers ({subscribers.length})
                      </h2>
                    </div>
                    {subscribers.length === 0 ? (
                      <p className="p-5 text-xs text-[#6B5454]">
                        No newsletter subscribers yet.
                      </p>
                    ) : (
                      <div className="divide-y divide-[#F1E8E2]">
                        {subscribers.map((s) => (
                          <div
                            key={s.id}
                            className="px-5 py-3 flex items-center justify-between text-xs"
                          >
                            <span className="font-medium text-[#261717]">
                              {s.email}
                            </span>
                            <span className="text-[#7A6161] tabular-nums">
                              {new Date(s.createdAt).toLocaleDateString()}
                            </span>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              )}

              {/* FOOTER & CONTACT SETTINGS */}
              {section === 'settings' && (
                <div className="grid lg:grid-cols-12 gap-6 items-start">
                  <form
                    onSubmit={handleSaveSettings}
                    className="lg:col-span-7 bg-white rounded-xl border border-[#E6DAD3] p-6 space-y-4 text-xs"
                  >
                    <div className="pb-3 border-b border-[#F1E8E2]">
                      <h2 className="text-sm font-bold text-[#261717]">
                        Customize Footer & Contact Details
                      </h2>
                      <p className="text-[#6B5454] mt-0.5">
                        Update your store phone, WhatsApp number, contact email,
                        and footer text anytime. Changes appear live on the storefront.
                      </p>
                    </div>

                    <div className="grid sm:grid-cols-2 gap-3.5">
                      <div>
                        <label className="block font-medium text-[#5E4747] mb-1">
                          Brand Name *
                        </label>
                        <input
                          type="text"
                          required
                          value={settingsForm.brandName}
                          onChange={(e) =>
                            setSettingsForm((prev) => ({
                              ...prev,
                              brandName: e.target.value,
                            }))
                          }
                          className="w-full px-3.5 py-2 rounded-lg border border-[#DFCFC7]"
                        />
                      </div>
                      <div>
                        <label className="block font-medium text-[#5E4747] mb-1">
                          Location / City *
                        </label>
                        <input
                          type="text"
                          required
                          value={settingsForm.location}
                          onChange={(e) =>
                            setSettingsForm((prev) => ({
                              ...prev,
                              location: e.target.value,
                            }))
                          }
                          placeholder="Karachi, Pakistan"
                          className="w-full px-3.5 py-2 rounded-lg border border-[#DFCFC7]"
                        />
                      </div>
                      <div>
                        <label className="block font-medium text-[#5E4747] mb-1">
                          Display Phone Number *
                        </label>
                        <input
                          type="text"
                          required
                          value={settingsForm.phone}
                          onChange={(e) =>
                            setSettingsForm((prev) => ({
                              ...prev,
                              phone: e.target.value,
                            }))
                          }
                          placeholder="0345-2667310"
                          className="w-full px-3.5 py-2 rounded-lg border border-[#DFCFC7] tabular-nums"
                        />
                      </div>
                      <div>
                        <label className="block font-medium text-[#5E4747] mb-1">
                          WhatsApp Number (with country code) *
                        </label>
                        <input
                          type="text"
                          required
                          value={settingsForm.whatsappNumber}
                          onChange={(e) =>
                            setSettingsForm((prev) => ({
                              ...prev,
                              whatsappNumber: e.target.value,
                            }))
                          }
                          placeholder="923452667310"
                          className="w-full px-3.5 py-2 rounded-lg border border-[#DFCFC7] tabular-nums"
                        />
                      </div>
                      <div className="sm:col-span-2">
                        <label className="block font-medium text-[#5E4747] mb-1">
                          Footer Contact Email *
                        </label>
                        <input
                          type="email"
                          required
                          value={settingsForm.email}
                          onChange={(e) =>
                            setSettingsForm((prev) => ({
                              ...prev,
                              email: e.target.value,
                            }))
                          }
                          placeholder="you@email.com"
                          className="w-full px-3.5 py-2 rounded-lg border border-[#DFCFC7]"
                        />
                      </div>
                      <div className="sm:col-span-2">
                        <label className="block font-medium text-[#5E4747] mb-1">
                          Footer Tagline
                        </label>
                        <textarea
                          rows={2}
                          value={settingsForm.tagline}
                          onChange={(e) =>
                            setSettingsForm((prev) => ({
                              ...prev,
                              tagline: e.target.value,
                            }))
                          }
                          className="w-full px-3.5 py-2 rounded-lg border border-[#DFCFC7]"
                        />
                      </div>
                      <div className="sm:col-span-2">
                        <label className="block font-medium text-[#5E4747] mb-1">
                          Bottom Payment Methods Line
                        </label>
                        <input
                          type="text"
                          value={settingsForm.paymentSummary}
                          onChange={(e) =>
                            setSettingsForm((prev) => ({
                              ...prev,
                              paymentSummary: e.target.value,
                            }))
                          }
                          className="w-full px-3.5 py-2 rounded-lg border border-[#DFCFC7]"
                        />
                      </div>
                      <div className="sm:col-span-2">
                        <label className="block font-medium text-[#5E4747] mb-1">
                          Bottom Copyright / Brand Line
                        </label>
                        <input
                          type="text"
                          value={settingsForm.copyrightText}
                          onChange={(e) =>
                            setSettingsForm((prev) => ({
                              ...prev,
                              copyrightText: e.target.value,
                            }))
                          }
                          className="w-full px-3.5 py-2 rounded-lg border border-[#DFCFC7]"
                        />
                      </div>
                    </div>

                    <div className="pt-2 flex justify-end">
                      <button
                        type="submit"
                        disabled={savingSettings}
                        className="px-5 py-2.5 rounded-lg bg-[#A82E58] text-white font-semibold hover:bg-[#8E2449] disabled:opacity-50 cursor-pointer"
                      >
                        {savingSettings ? 'Saving...' : 'Save Footer Settings'}
                      </button>
                    </div>
                  </form>

                  {/* Live Footer Preview */}
                  <div className="lg:col-span-5 bg-[#1F1313] text-[#D7C7C7] rounded-xl p-6 space-y-5">
                    <div className="text-[11px] uppercase tracking-wider text-[#B5A0A0] font-semibold">
                      Live Footer Preview
                    </div>
                    <div>
                      <div className="font-display text-lg font-bold text-white">
                        {settingsForm.brandName || 'Brand Name'}
                      </div>
                      <p className="mt-2 text-xs text-[#B5A0A0] leading-relaxed">
                        {settingsForm.tagline}
                      </p>
                    </div>
                    <div className="pt-3 border-t border-white/10 space-y-1.5 text-xs text-[#B5A0A0]">
                      <div className="text-white font-semibold uppercase text-[11px] tracking-wider mb-1">
                        Contact Studio
                      </div>
                      <div>Phone / WhatsApp: {settingsForm.phone}</div>
                      <div>Email: {settingsForm.email}</div>
                      <div>{settingsForm.location}</div>
                    </div>
                    <div className="pt-3 border-t border-white/10 text-[11px] text-[#8E7979] space-y-1">
                      <div>{settingsForm.copyrightText}</div>
                      <div>{settingsForm.paymentSummary}</div>
                    </div>
                  </div>
                </div>
              )}
            </>
          )}
        </main>
      </div>

      {/* Add / Edit Product Modal */}
      {productFormOpen && (
        <div
          className="fixed inset-0 z-50 bg-[#261717]/55 backdrop-blur-xs flex items-center justify-center p-4"
          onClick={() => setProductFormOpen(false)}
        >
          <div
            className="bg-white rounded-2xl max-w-lg w-full max-h-[90vh] overflow-y-auto border border-[#E6DAD3] p-6 space-y-4"
            onClick={(e) => e.stopPropagation()}
          >
            <h3 className="font-display text-xl font-bold text-[#261717]">
              {editingProduct ? `Edit: ${editingProduct.name}` : 'Add New Dress'}
            </h3>
            <form onSubmit={handleSaveProduct} className="space-y-3.5 text-xs">
              <div>
                <label className="block font-medium text-[#5E4747] mb-1">
                  Dress Name *
                </label>
                <input
                  type="text"
                  required
                  value={pName}
                  onChange={(e) => setPName(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg border border-[#DFCFC7]"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-medium text-[#5E4747] mb-1">
                    Category *
                  </label>
                  <select
                    value={pCat}
                    onChange={(e) => setPCat(e.target.value)}
                    className="w-full px-3 py-2 rounded-lg border border-[#DFCFC7]"
                  >
                    {CATEGORY_OPTIONS.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.label}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block font-medium text-[#5E4747] mb-1">
                    Backdrop Tone
                  </label>
                  <select
                    value={pBg}
                    onChange={(e) => setPBg(e.target.value)}
                    className="w-full px-3 py-2 rounded-lg border border-[#DFCFC7]"
                  >
                    <option value="bg-rose">Soft Rose</option>
                    <option value="bg-mint">Mint Cotton</option>
                    <option value="bg-peach">Warm Peach</option>
                    <option value="bg-lav">Lavender</option>
                    <option value="bg-sky">Sky Lawn</option>
                  </select>
                </div>
              </div>
              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="block font-medium text-[#5E4747] mb-1">
                    Price (PKR) *
                  </label>
                  <input
                    type="number"
                    required
                    min={1}
                    value={pPrice}
                    onChange={(e) => setPPrice(e.target.value)}
                    className="w-full px-3 py-2 rounded-lg border border-[#DFCFC7] tabular-nums"
                  />
                </div>
                <div>
                  <label className="block font-medium text-[#5E4747] mb-1">
                    Old Price
                  </label>
                  <input
                    type="number"
                    min={1}
                    value={pOld}
                    onChange={(e) => setPOld(e.target.value)}
                    placeholder="Optional"
                    className="w-full px-3 py-2 rounded-lg border border-[#DFCFC7] tabular-nums"
                  />
                </div>
                <div>
                  <label className="block font-medium text-[#5E4747] mb-1">
                    Stock *
                  </label>
                  <input
                    type="number"
                    required
                    min={0}
                    value={pStock}
                    onChange={(e) => setPStock(e.target.value)}
                    className="w-full px-3 py-2 rounded-lg border border-[#DFCFC7] tabular-nums"
                  />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-medium text-[#5E4747] mb-1">
                    Badge Label
                  </label>
                  <input
                    type="text"
                    value={pBadge}
                    onChange={(e) => setPBadge(e.target.value)}
                    placeholder="Best Seller, Sale, Eid Special..."
                    className="w-full px-3 py-2 rounded-lg border border-[#DFCFC7]"
                  />
                </div>
                <div>
                  <label className="block font-medium text-[#5E4747] mb-1">
                    Sizes (comma separated)
                  </label>
                  <input
                    type="text"
                    value={pSizes}
                    onChange={(e) => setPSizes(e.target.value)}
                    className="w-full px-3 py-2 rounded-lg border border-[#DFCFC7]"
                  />
                </div>
              </div>
              <div>
                <label className="block font-medium text-[#5E4747] mb-1">
                  Image URL (optional)
                </label>
                <input
                  type="text"
                  value={pImageUrl}
                  onChange={(e) => setPImageUrl(e.target.value)}
                  placeholder="/src/assets/images/... or https://..."
                  className="w-full px-3 py-2 rounded-lg border border-[#DFCFC7]"
                />
              </div>
              <div>
                <label className="block font-medium text-[#5E4747] mb-1">
                  Description *
                </label>
                <textarea
                  required
                  rows={3}
                  value={pDesc}
                  onChange={(e) => setPDesc(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg border border-[#DFCFC7]"
                />
              </div>
              <label className="flex items-center gap-2 font-medium text-[#261717]">
                <input
                  type="checkbox"
                  checked={pIsNew}
                  onChange={(e) => setPIsNew(e.target.checked)}
                />
                Mark as New Arrival
              </label>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setProductFormOpen(false)}
                  className="px-4 py-2 rounded-lg border border-[#DFCFC7] font-semibold cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={savingProduct}
                  className="px-5 py-2 rounded-lg bg-[#A82E58] text-white font-semibold cursor-pointer"
                >
                  {savingProduct ? 'Saving...' : 'Save Dress'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
