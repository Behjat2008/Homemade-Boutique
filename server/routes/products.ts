import crypto from 'node:crypto';
import {Router} from 'express';
import {optionalAuth, requireAdmin, type AuthenticatedRequest} from '../auth.ts';
import {getStore, mutateStore} from '../db.ts';
import type {ProductRecord, ReviewRecord} from '../types.ts';

const router = Router();

function isSafeImageUrl(url: string): boolean {
  if (!url) return true;
  if (url.startsWith('/src/assets/')) return true;
  try {
    const parsed = new URL(url);
    return parsed.protocol === 'https:' || parsed.protocol === 'http:';
  } catch {
    return false;
  }
}

router.get('/products', async (req, res) => {
  try {
    const store = await getStore();
    const cat = typeof req.query.cat === 'string' ? req.query.cat : 'all';
    const search = typeof req.query.search === 'string' ? req.query.search.trim().toLowerCase() : '';
    const sort = typeof req.query.sort === 'string' ? req.query.sort : 'default';

    let list = [...store.products];

    if (cat === 'new') {
      list = list.filter((p) => p.isNew);
    } else if (cat === 'sale') {
      list = list.filter((p) => p.old !== null && p.old > p.price);
    } else if (cat !== 'all') {
      list = list.filter((p) => p.cat === cat);
    }

    if (search) {
      list = list.filter(
        (p) =>
          p.name.toLowerCase().includes(search) ||
          p.desc.toLowerCase().includes(search) ||
          p.cat.toLowerCase().includes(search),
      );
    }

    if (sort === 'low') list.sort((a, b) => a.price - b.price);
    else if (sort === 'high') list.sort((a, b) => b.price - a.price);
    else if (sort === 'rating') list.sort((a, b) => b.rating - a.rating);
    else if (sort === 'newest') list.sort((a, b) => b.id - a.id);

    const categories = store.categories.map((c) => ({
      ...c,
      count:
        c.id === 'all'
          ? store.products.length
          : store.products.filter((p) => p.cat === c.id).length,
    }));

    res.json({products: list, categories});
  } catch (err) {
    console.error('List products error:', err);
    res.status(500).json({error: 'Unable to load products.'});
  }
});

router.get('/products/:id', async (req, res) => {
  try {
    const id = Number(req.params.id);
    if (!Number.isInteger(id) || id <= 0) {
      res.status(400).json({error: 'Invalid product ID.'});
      return;
    }

    const store = await getStore();
    const product = store.products.find((p) => p.id === id);
    if (!product) {
      res.status(404).json({error: 'Product not found.'});
      return;
    }

    const reviews = store.reviews.filter((r) => r.productId === id);
    res.json({product, reviews});
  } catch (err) {
    console.error('Get product error:', err);
    res.status(500).json({error: 'Unable to load product.'});
  }
});

router.post('/products/:id/reviews', optionalAuth, async (req: AuthenticatedRequest, res) => {
  try {
    const id = Number(req.params.id);
    if (!Number.isInteger(id) || id <= 0) {
      res.status(400).json({error: 'Invalid product ID.'});
      return;
    }

    const {author, city, rating, text} = req.body ?? {};
    const cleanAuthor =
      typeof author === 'string' && author.trim()
        ? author.trim()
        : req.auth?.name || 'Customer';
    const cleanCity = typeof city === 'string' && city.trim() ? city.trim() : 'Karachi';
    const numRating = Number(rating);
    const cleanText = typeof text === 'string' ? text.trim() : '';

    if (!Number.isFinite(numRating) || numRating < 1 || numRating > 5) {
      res.status(400).json({error: 'Rating must be between 1 and 5.'});
      return;
    }
    if (cleanText.length < 4) {
      res.status(400).json({error: 'Please write a brief review.'});
      return;
    }

    const created = await mutateStore((s) => {
      const product = s.products.find((p) => p.id === id);
      if (!product) return null;

      const rev: ReviewRecord = {
        id: `rev-${crypto.randomUUID().slice(0, 8)}`,
        productId: id,
        userId: req.auth?.userId ?? null,
        author: cleanAuthor,
        city: cleanCity,
        rating: Math.round(numRating),
        text: cleanText,
        createdAt: new Date().toISOString(),
      };
      s.reviews.unshift(rev);

      const prodReviews = s.reviews.filter((r) => r.productId === id);
      const totalReviews = Math.max(product.reviews + 1, prodReviews.length);
      const weightedAvg =
        (product.rating * product.reviews + rev.rating) / (product.reviews + 1);
      product.reviews = totalReviews;
      product.rating = Number(weightedAvg.toFixed(1));

      return {review: rev, product};
    });

    if (!created) {
      res.status(404).json({error: 'Product not found.'});
      return;
    }

    res.status(201).json(created);
  } catch (err) {
    console.error('Create review error:', err);
    res.status(500).json({error: 'Unable to submit review.'});
  }
});

router.post('/admin/products', requireAdmin, async (req, res) => {
  try {
    const {
      name,
      cat,
      price,
      old,
      imageUrl,
      bg,
      sizes,
      colors,
      isNew,
      badge,
      stock,
      desc,
    } = req.body ?? {};

    const cleanName = typeof name === 'string' ? name.trim() : '';
    const cleanCat = typeof cat === 'string' ? cat.trim() : '';
    const numPrice = Number(price);
    const numOld = old === null || old === '' || old === undefined ? null : Number(old);
    const numStock = Number(stock);
    const cleanDesc = typeof desc === 'string' ? desc.trim() : '';
    const cleanImageUrl = typeof imageUrl === 'string' ? imageUrl.trim() : '';

    if (!cleanName || !cleanCat) {
      res.status(400).json({error: 'Product name and category are required.'});
      return;
    }
    if (!Number.isFinite(numPrice) || numPrice <= 0) {
      res.status(400).json({error: 'Price must be a positive number.'});
      return;
    }
    if (numOld !== null && (!Number.isFinite(numOld) || numOld <= 0)) {
      res.status(400).json({error: 'Original price must be positive.'});
      return;
    }
    if (!Number.isFinite(numStock) || numStock < 0) {
      res.status(400).json({error: 'Stock must be 0 or greater.'});
      return;
    }
    if (!isSafeImageUrl(cleanImageUrl)) {
      res.status(400).json({error: 'Invalid image URL.'});
      return;
    }

    const parsedSizes = Array.isArray(sizes)
      ? sizes.filter((x): x is string => typeof x === 'string' && x.trim().length > 0)
      : ['1Y', '2Y', '3Y', '4Y', '5Y'];
    const parsedColors = Array.isArray(colors)
      ? colors.filter((x): x is string => typeof x === 'string' && x.trim().length > 0)
      : ['#FFB6C1', '#FFFFFF'];

    const product = await mutateStore((s) => {
      const nextId = s.products.reduce((m, p) => Math.max(m, p.id), 0) + 1;
      const item: ProductRecord = {
        id: nextId,
        name: cleanName,
        cat: cleanCat,
        price: Math.round(numPrice),
        old: numOld !== null ? Math.round(numOld) : null,
        imageUrl: cleanImageUrl || null,
        motif: cleanCat,
        bg: typeof bg === 'string' && bg ? bg : 'bg-rose',
        sizes: parsedSizes.length ? parsedSizes : ['1Y', '2Y', '3Y'],
        colors: parsedColors.length ? parsedColors : ['#FFB6C1', '#FFFFFF'],
        rating: 5.0,
        reviews: 0,
        isNew: Boolean(isNew),
        badge: typeof badge === 'string' ? badge.trim() : '',
        stock: Math.round(numStock),
        desc: cleanDesc || 'Handmade pure cotton baby outfit crafted in Karachi.',
        createdAt: new Date().toISOString(),
      };
      s.products.unshift(item);
      return item;
    });

    res.status(201).json({product});
  } catch (err) {
    console.error('Create product error:', err);
    res.status(500).json({error: 'Unable to create product.'});
  }
});

router.put('/admin/products/:id', requireAdmin, async (req, res) => {
  try {
    const id = Number(req.params.id);
    if (!Number.isInteger(id) || id <= 0) {
      res.status(400).json({error: 'Invalid product ID.'});
      return;
    }

    const {
      name,
      cat,
      price,
      old,
      imageUrl,
      bg,
      sizes,
      colors,
      isNew,
      badge,
      stock,
      desc,
    } = req.body ?? {};

    if (typeof imageUrl === 'string' && !isSafeImageUrl(imageUrl.trim())) {
      res.status(400).json({error: 'Invalid image URL.'});
      return;
    }

    const updated = await mutateStore((s) => {
      const product = s.products.find((p) => p.id === id);
      if (!product) return null;

      if (typeof name === 'string' && name.trim()) product.name = name.trim();
      if (typeof cat === 'string' && cat.trim()) {
        product.cat = cat.trim();
        product.motif = cat.trim();
      }
      if (price !== undefined && Number.isFinite(Number(price)) && Number(price) > 0) {
        product.price = Math.round(Number(price));
      }
      if (old !== undefined) {
        product.old =
          old === null || old === '' ? null : Math.round(Number(old));
      }
      if (imageUrl !== undefined) {
        product.imageUrl = typeof imageUrl === 'string' && imageUrl.trim() ? imageUrl.trim() : null;
      }
      if (typeof bg === 'string' && bg) product.bg = bg;
      if (Array.isArray(sizes) && sizes.length > 0) {
        product.sizes = sizes.map(String);
      }
      if (Array.isArray(colors) && colors.length > 0) {
        product.colors = colors.map(String);
      }
      if (isNew !== undefined) product.isNew = Boolean(isNew);
      if (typeof badge === 'string') product.badge = badge.trim();
      if (stock !== undefined && Number.isFinite(Number(stock)) && Number(stock) >= 0) {
        product.stock = Math.round(Number(stock));
      }
      if (typeof desc === 'string' && desc.trim()) product.desc = desc.trim();

      return product;
    });

    if (!updated) {
      res.status(404).json({error: 'Product not found.'});
      return;
    }

    res.json({product: updated});
  } catch (err) {
    console.error('Update product error:', err);
    res.status(500).json({error: 'Unable to update product.'});
  }
});

router.delete('/admin/products/:id', requireAdmin, async (req, res) => {
  try {
    const id = Number(req.params.id);
    if (!Number.isInteger(id) || id <= 0) {
      res.status(400).json({error: 'Invalid product ID.'});
      return;
    }

    const removed = await mutateStore((s) => {
      const idx = s.products.findIndex((p) => p.id === id);
      if (idx === -1) return false;
      s.products.splice(idx, 1);
      return true;
    });

    if (!removed) {
      res.status(404).json({error: 'Product not found.'});
      return;
    }

    res.json({deleted: true, id});
  } catch (err) {
    console.error('Delete product error:', err);
    res.status(500).json({error: 'Unable to delete product.'});
  }
});

export default router;
