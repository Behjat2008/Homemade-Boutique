import crypto from 'node:crypto';
import {Router} from 'express';
import {
  requireAdmin,
  requireAuth,
  type AuthenticatedRequest,
} from '../auth.ts';
import {getStore, mutateStore} from '../db.ts';

const router = Router();

router.get('/wishlist', requireAuth, (req: AuthenticatedRequest, res) => {
  const auth = req.auth!;
  if (auth.role !== 'customer') {
    res.json({wishlist: []});
    return;
  }
  const store = getStore();
  const user = store.users.find((u) => u.id === auth.userId);
  res.json({wishlist: user?.wishlist ?? []});
});

router.post('/wishlist/toggle', requireAuth, (req: AuthenticatedRequest, res) => {
  const auth = req.auth!;
  if (auth.role !== 'customer') {
    res.status(403).json({error: 'Customer account required.'});
    return;
  }
  const productId = Number(req.body?.productId);
  if (!Number.isInteger(productId) || productId <= 0) {
    res.status(400).json({error: 'Invalid product ID.'});
    return;
  }

  const result = mutateStore((s) => {
    const user = s.users.find((u) => u.id === auth.userId);
    if (!user) return null;
    const exists = user.wishlist.includes(productId);
    if (exists) {
      user.wishlist = user.wishlist.filter((id) => id !== productId);
    } else {
      user.wishlist.push(productId);
    }
    return {wishlist: user.wishlist, added: !exists};
  });

  if (!result) {
    res.status(404).json({error: 'Account not found.'});
    return;
  }

  res.json(result);
});

router.post('/newsletter', (req, res) => {
  const email = typeof req.body?.email === 'string' ? req.body.email.trim().toLowerCase() : '';
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    res.status(400).json({error: 'Please enter a valid email address.'});
    return;
  }

  const result = mutateStore((s) => {
    if (s.subscribers.some((sub) => sub.email.toLowerCase() === email)) {
      return {alreadySubscribed: true};
    }
    s.subscribers.unshift({
      id: `sub-${crypto.randomUUID().slice(0, 8)}`,
      email,
      createdAt: new Date().toISOString(),
    });
    return {alreadySubscribed: false};
  });

  res.status(result.alreadySubscribed ? 200 : 201).json(result);
});

router.get('/admin/overview', requireAdmin, (_req, res) => {
  const store = getStore();
  const totalRevenue = store.orders
    .filter((o) => o.status !== 'Cancelled')
    .reduce((sum, o) => sum + o.total, 0);
  const pendingOrders = store.orders.filter(
    (o) => o.status === 'Processing' || o.status === 'Confirmed' || o.status === 'Stitching',
  ).length;
  const pendingCustomOrders = store.customOrders.filter(
    (c) => c.status === 'Pending Review' || c.status === 'Quoted' || c.status === 'In Stitching',
  ).length;
  const lowStockProducts = store.products.filter((p) => p.stock <= 5);

  const customers = store.users.map((u) => ({
    id: u.id,
    name: u.name,
    email: u.email,
    phone: u.phone,
    city: u.city,
    ordersCount: store.orders.filter(
      (o) => o.userId === u.id || o.email.toLowerCase() === u.email.toLowerCase(),
    ).length,
    createdAt: u.createdAt,
  }));

  res.json({
    stats: {
      totalRevenue,
      totalOrders: store.orders.length,
      pendingOrders,
      customOrdersCount: store.customOrders.length,
      pendingCustomOrders,
      totalProducts: store.products.length,
      lowStockCount: lowStockProducts.length,
      customersCount: customers.length,
      subscribersCount: store.subscribers.length,
    },
    lowStockProducts,
    customers,
    subscribers: store.subscribers,
  });
});

router.get('/settings', (_req, res) => {
  const store = getStore();
  res.json({settings: store.siteSettings});
});

router.put('/admin/settings', requireAdmin, (req, res) => {
  const {
    brandName,
    tagline,
    phone,
    whatsappNumber,
    email,
    location,
    paymentSummary,
    copyrightText,
  } = req.body ?? {};

  const cleanBrand = typeof brandName === 'string' ? brandName.trim() : '';
  const cleanTagline = typeof tagline === 'string' ? tagline.trim() : '';
  const cleanPhone = typeof phone === 'string' ? phone.trim() : '';
  const cleanWa =
    typeof whatsappNumber === 'string'
      ? whatsappNumber.replace(/\D/g, '')
      : '';
  const cleanEmail = typeof email === 'string' ? email.trim() : '';
  const cleanLocation = typeof location === 'string' ? location.trim() : '';
  const cleanPayments =
    typeof paymentSummary === 'string' ? paymentSummary.trim() : '';
  const cleanCopyright =
    typeof copyrightText === 'string' ? copyrightText.trim() : '';

  if (!cleanBrand || !cleanPhone || !cleanEmail || !cleanLocation) {
    res.status(400).json({
      error: 'Brand name, phone, email, and location are required.',
    });
    return;
  }

  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
    res.status(400).json({error: 'Please enter a valid contact email.'});
    return;
  }

  if (cleanWa.length < 10) {
    res.status(400).json({
      error: 'WhatsApp number should contain country code and digits (e.g. 923452667310).',
    });
    return;
  }

  const updated = mutateStore((s) => {
    s.siteSettings = {
      brandName: cleanBrand,
      tagline: cleanTagline || s.siteSettings.tagline,
      phone: cleanPhone,
      whatsappNumber: cleanWa,
      email: cleanEmail,
      location: cleanLocation,
      paymentSummary: cleanPayments || s.siteSettings.paymentSummary,
      copyrightText: cleanCopyright || s.siteSettings.copyrightText,
    };
    return s.siteSettings;
  });

  res.json({settings: updated});
});

export default router;
