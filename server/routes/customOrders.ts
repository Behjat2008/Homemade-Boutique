import {Router} from 'express';
import {
  optionalAuth,
  requireAdmin,
  requireAuth,
  type AuthenticatedRequest,
} from '../auth.ts';
import {getStore, mutateStore} from '../db.ts';
import type {CustomOrderRecord, CustomOrderStatus} from '../types.ts';

const router = Router();

const VALID_CUSTOM_STATUSES: CustomOrderStatus[] = [
  'Pending Review',
  'Quoted',
  'In Stitching',
  'Ready',
  'Delivered',
  'Cancelled',
];

function isSafeHttpUrl(val: string): boolean {
  if (!val) return true;
  try {
    const parsed = new URL(val);
    return parsed.protocol === 'https:' || parsed.protocol === 'http:';
  } catch {
    return false;
  }
}

router.post('/custom-orders', optionalAuth, async (req: AuthenticatedRequest, res) => {
  try {
    const {name, phone, email, size, type, color, desc, city, budget, imgurl} =
      req.body ?? {};

    const cleanName = typeof name === 'string' ? name.trim() : '';
    const cleanPhone = typeof phone === 'string' ? phone.trim() : '';
    const cleanEmail = typeof email === 'string' ? email.trim() : '';
    const cleanSize = typeof size === 'string' ? size.trim() : '';
    const cleanType = typeof type === 'string' ? type.trim() : '';
    const cleanColor = typeof color === 'string' ? color.trim() : '';
    const cleanDesc = typeof desc === 'string' ? desc.trim() : '';
    const cleanCity = typeof city === 'string' ? city.trim() : '';
    const cleanBudget = typeof budget === 'string' ? budget.trim() : 'Rs 1,500 – 3,000';
    const cleanImg = typeof imgurl === 'string' ? imgurl.trim() : '';

    if (
      !cleanName ||
      !cleanPhone ||
      !cleanSize ||
      !cleanType ||
      !cleanColor ||
      !cleanDesc ||
      !cleanCity
    ) {
      res.status(400).json({error: 'Please fill in all required custom design fields.'});
      return;
    }
    if (!isSafeHttpUrl(cleanImg)) {
      res.status(400).json({error: 'Reference image link must be a valid http/https URL.'});
      return;
    }

    const record: CustomOrderRecord = {
      id: `CUST-${Date.now().toString().slice(-6)}`,
      userId: req.auth?.role === 'customer' ? req.auth.userId : null,
      name: cleanName,
      phone: cleanPhone,
      email: cleanEmail,
      size: cleanSize,
      type: cleanType,
      color: cleanColor,
      desc: cleanDesc,
      city: cleanCity,
      budget: cleanBudget,
      imgurl: cleanImg,
      status: 'Pending Review',
      quotedPrice: null,
      adminNotes: '',
      createdAt: new Date().toISOString(),
    };

    await mutateStore((s) => {
      s.customOrders.unshift(record);
    });

    res.status(201).json({customOrder: record});
  } catch (err) {
    console.error('Create custom order error:', err);
    res.status(500).json({error: 'Unable to submit custom design request.'});
  }
});

router.get('/custom-orders/my', requireAuth, async (req: AuthenticatedRequest, res) => {
  try {
    const auth = req.auth!;
    const store = await getStore();
    const list = store.customOrders.filter(
      (c) =>
        c.userId === auth.userId ||
        (c.email && c.email.toLowerCase() === auth.email.toLowerCase()),
    );
    res.json({customOrders: list});
  } catch (err) {
    console.error('My custom orders error:', err);
    res.status(500).json({error: 'Unable to load custom orders.'});
  }
});

router.get('/admin/custom-orders', requireAdmin, async (_req, res) => {
  try {
    const store = await getStore();
    res.json({customOrders: store.customOrders});
  } catch (err) {
    console.error('Admin custom orders error:', err);
    res.status(500).json({error: 'Unable to load custom orders.'});
  }
});

router.patch('/admin/custom-orders/:id', requireAdmin, async (req, res) => {
  try {
    const id = req.params.id;
    const {status, quotedPrice, adminNotes} = req.body ?? {};

    if (status !== undefined && !VALID_CUSTOM_STATUSES.includes(status)) {
      res.status(400).json({error: 'Invalid custom order status.'});
      return;
    }

    const updated = await mutateStore((s) => {
      const item = s.customOrders.find((c) => c.id === id);
      if (!item) return null;
      if (status !== undefined) item.status = status;
      if (quotedPrice !== undefined) {
        item.quotedPrice =
          quotedPrice === null || quotedPrice === ''
            ? null
            : Math.max(0, Math.round(Number(quotedPrice)));
      }
      if (typeof adminNotes === 'string') item.adminNotes = adminNotes.trim();
      return item;
    });

    if (!updated) {
      res.status(404).json({error: 'Custom order not found.'});
      return;
    }

    res.json({customOrder: updated});
  } catch (err) {
    console.error('Update custom order error:', err);
    res.status(500).json({error: 'Unable to update custom order.'});
  }
});

export default router;
