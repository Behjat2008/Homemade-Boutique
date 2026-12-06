import {Router} from 'express';
import {
  optionalAuth,
  requireAdmin,
  requireAuth,
  type AuthenticatedRequest,
} from '../auth.ts';
import {getStore, mutateStore} from '../db.ts';
import type {OrderItemRecord, OrderRecord, OrderStatus} from '../types.ts';

const router = Router();

const VALID_STATUSES: OrderStatus[] = [
  'Processing',
  'Confirmed',
  'Stitching',
  'Shipped',
  'Delivered',
  'Cancelled',
];

function normalizePhone(phone: string): string {
  return phone.replace(/\D/g, '').slice(-10);
}

router.post('/promo/validate', async (req, res) => {
  try {
    const {code, subtotal} = req.body ?? {};
    const cleanCode = typeof code === 'string' ? code.trim().toUpperCase() : '';
    const numSub = Number(subtotal) || 0;

    if (!cleanCode) {
      res.status(400).json({valid: false, error: 'Please enter a promo code.'});
      return;
    }

    const store = await getStore();
    const promo = store.promoCodes.find(
      (p) => p.active && p.code.toUpperCase() === cleanCode,
    );

    if (!promo) {
      res.status(404).json({
        valid: false,
        error: 'Invalid code. Try: GULABI10, BABY15, KARACHI20, EID25',
      });
      return;
    }

    const discountAmount = Math.round((numSub * promo.discountPercent) / 100);
    res.json({
      valid: true,
      code: promo.code,
      discountPercent: promo.discountPercent,
      discountAmount,
    });
  } catch (err) {
    console.error('Promo validate error:', err);
    res.status(500).json({valid: false, error: 'Unable to validate promo code.'});
  }
});

router.post('/orders', optionalAuth, async (req: AuthenticatedRequest, res) => {
  try {
    const {name, phone, email, city, address, payment, items, promoCode} = req.body ?? {};

    const cleanName = typeof name === 'string' ? name.trim() : '';
    const cleanPhone = typeof phone === 'string' ? phone.trim() : '';
    const cleanEmail = typeof email === 'string' ? email.trim() : '';
    const cleanCity = typeof city === 'string' ? city.trim() : '';
    const cleanAddr = typeof address === 'string' ? address.trim() : '';
    const cleanPayment =
      typeof payment === 'string' && payment.trim()
        ? payment.trim()
        : 'Cash on Delivery';

    if (!cleanName || !cleanPhone || !cleanCity || !cleanAddr) {
      res.status(400).json({error: 'Please fill in all required delivery fields.'});
      return;
    }

    if (!Array.isArray(items) || items.length === 0) {
      res.status(400).json({error: 'Your bag is empty.'});
      return;
    }

    type OrderMutationResult =
      | {ok: true; order: OrderRecord}
      | {ok: false; status: number; error: string};

    const result = await mutateStore<OrderMutationResult>((s) => {
      const resolvedItems: OrderItemRecord[] = [];
      let subtotal = 0;

      for (const rawItem of items) {
        const pid = Number(rawItem?.pid);
        const qty = Math.max(1, Math.min(20, Math.round(Number(rawItem?.qty) || 1)));
        const size = typeof rawItem?.size === 'string' ? rawItem.size : '2Y';
        const color = typeof rawItem?.color === 'string' ? rawItem.color : '';

        const product = s.products.find((p) => p.id === pid);
        if (!product) {
          return {
            ok: false,
            error: `Product #${pid} is no longer available.`,
            status: 400,
          };
        }
        if (product.stock < qty) {
          return {
            ok: false,
            error: `Only ${product.stock} left in stock for ${product.name}.`,
            status: 409,
          };
        }

        resolvedItems.push({
          pid: product.id,
          name: product.name,
          size,
          color,
          qty,
          price: product.price,
          imageUrl: product.imageUrl,
          bg: product.bg,
        });
        subtotal += product.price * qty;
      }

      for (const line of resolvedItems) {
        const product = s.products.find((p) => p.id === line.pid);
        if (product) {
          product.stock = Math.max(0, product.stock - line.qty);
        }
      }

      const shipping = subtotal >= 2000 ? 0 : 200;
      let discount = 0;
      let appliedCode: string | null = null;

      if (typeof promoCode === 'string' && promoCode.trim()) {
        const upper = promoCode.trim().toUpperCase();
        const promo = s.promoCodes.find(
          (p) => p.active && p.code.toUpperCase() === upper,
        );
        if (promo) {
          discount = Math.round((subtotal * promo.discountPercent) / 100);
          appliedCode = promo.code;
        }
      }

      const total = Math.max(0, subtotal + shipping - discount);
      const orderId = `GD-${Date.now().toString().slice(-6)}`;
      const now = new Date();

      const order: OrderRecord = {
        id: orderId,
        userId: req.auth?.role === 'customer' ? req.auth.userId : null,
        date: now.toLocaleDateString('en-PK', {
          day: '2-digit',
          month: 'short',
          year: 'numeric',
        }),
        name: cleanName,
        phone: cleanPhone,
        email: cleanEmail,
        city: cleanCity,
        address: cleanAddr,
        payment: cleanPayment,
        items: resolvedItems,
        subtotal,
        shipping,
        discount,
        promoCode: appliedCode,
        total,
        status: 'Processing',
        createdAt: now.toISOString(),
      };

      s.orders.unshift(order);
      return {ok: true, order};
    });

    if (!result.ok) {
      res.status(result.status).json({error: result.error});
      return;
    }

    res.status(201).json({order: result.order});
  } catch (err) {
    console.error('Create order error:', err);
    res.status(500).json({error: 'Unable to place order right now.'});
  }
});

router.get('/orders/my', requireAuth, async (req: AuthenticatedRequest, res) => {
  try {
    const auth = req.auth!;
    const store = await getStore();
    const list = store.orders.filter(
      (o) =>
        o.userId === auth.userId ||
        (o.email && o.email.toLowerCase() === auth.email.toLowerCase()),
    );
    res.json({orders: list});
  } catch (err) {
    console.error('My orders error:', err);
    res.status(500).json({error: 'Unable to load your orders.'});
  }
});

router.get('/orders/track', async (req, res) => {
  try {
    const id = typeof req.query.id === 'string' ? req.query.id.trim().toUpperCase() : '';
    const phone = typeof req.query.phone === 'string' ? normalizePhone(req.query.phone) : '';

    if (!id || !phone || phone.length < 7) {
      res.status(400).json({error: 'Please provide both Order ID and Phone number.'});
      return;
    }

    const store = await getStore();
    const order = store.orders.find(
      (o) => o.id.toUpperCase() === id && normalizePhone(o.phone) === phone,
    );

    if (!order) {
      res.status(404).json({error: 'No matching order found. Check Order ID and phone.'});
      return;
    }

    res.json({order});
  } catch (err) {
    console.error('Track order error:', err);
    res.status(500).json({error: 'Unable to track order.'});
  }
});

router.get('/admin/orders', requireAdmin, async (req, res) => {
  try {
    const status = typeof req.query.status === 'string' ? req.query.status : 'all';
    const store = await getStore();
    const list =
      status === 'all'
        ? store.orders
        : store.orders.filter((o) => o.status === status);
    res.json({orders: list});
  } catch (err) {
    console.error('Admin orders error:', err);
    res.status(500).json({error: 'Unable to load orders.'});
  }
});

router.patch('/admin/orders/:id', requireAdmin, async (req, res) => {
  try {
    const id = req.params.id;
    const {status} = req.body ?? {};
    if (!VALID_STATUSES.includes(status)) {
      res.status(400).json({error: 'Invalid order status.'});
      return;
    }

    const updated = await mutateStore((s) => {
      const order = s.orders.find((o) => o.id === id);
      if (!order) return null;
      order.status = status;
      return order;
    });

    if (!updated) {
      res.status(404).json({error: 'Order not found.'});
      return;
    }

    res.json({order: updated});
  } catch (err) {
    console.error('Update order status error:', err);
    res.status(500).json({error: 'Unable to update order status.'});
  }
});

export default router;
