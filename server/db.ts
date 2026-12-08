import fs from 'node:fs';
import path from 'node:path';
import {Pool, type PoolClient} from 'pg';
import type {
  AdminConfigRecord,
  CategoryRecord,
  CustomOrderRecord,
  OrderRecord,
  ProductRecord,
  PromoCodeRecord,
  ReviewRecord,
  SiteSettingsRecord,
  StoreData,
  SubscriberRecord,
  UserRecord,
} from './types.ts';

const DATA_DIR = path.resolve(process.cwd(), 'data');
const STORE_PATH = path.join(DATA_DIR, 'store.json');

export function createDefaultSiteSettings(): SiteSettingsRecord {
  return {
    brandName: 'HomeBoutique',
    tagline:
      'Karachi ki apni handmade baby clothes boutique. Haath se bana, dil se diya.',
    phone: '0345-2667310',
    whatsappNumber: '923452667310',
    email: 'muhammadbehjat369@gmail.com',
    location: 'Karachi, Pakistan',
    paymentSummary: 'Cash on Delivery · EasyPaisa · JazzCash · Bank Transfer',
    copyrightText: 'HomeBoutique · Handmade Babywear Karachi',
  };
}

function createInitialData(): StoreData {
  const now = new Date().toISOString();
  return {
    categories: [
      {id: 'all', name: 'Sab Kapre', icon: 'all'},
      {id: 'frock', name: 'Frocks', icon: 'frock'},
      {id: 'jhabla', name: 'Jhablay', icon: 'jhabla'},
      {id: 'shalwar', name: 'Shalwar Kameez', icon: 'shalwar'},
      {id: 'sharara', name: 'Sharara Set', icon: 'sharara'},
      {id: 'ghaghra', name: 'Ghaghra Choli', icon: 'ghaghra'},
      {id: 'kurta', name: 'Kurta Shalwar', icon: 'kurta'},
    ],
    products: [
      {
        id: 1,
        name: 'Gulabi Party Frock',
        cat: 'frock',
        price: 1400,
        old: 1800,
        imageUrl: '/src/assets/images/prod_gulabi_frock_1796364268296.jpg',
        motif: 'frock',
        bg: 'bg-rose',
        sizes: ['1Y', '2Y', '3Y', '4Y', '5Y'],
        colors: ['#FFB6C1', '#FFFFFF', '#FF69B4'],
        rating: 4.9,
        reviews: 38,
        isNew: true,
        badge: 'Best Seller',
        stock: 6,
        desc: 'Khubsoorat gulabi frock jis mein gota kinari aur bow lagi hai. 100% cotton, garmi mein bhi aaraam deh. Eid aur parties ke liye perfect.',
        createdAt: now,
      },
      {
        id: 2,
        name: 'Cotton Jhabla Set',
        cat: 'jhabla',
        price: 850,
        old: null,
        imageUrl: '/src/assets/images/prod_cotton_jhabla_1796364269788.jpg',
        motif: 'jhabla',
        bg: 'bg-mint',
        sizes: ['1Y', '2Y', '3Y'],
        colors: ['#A8D8C8', '#FFFFFF', '#FFD700'],
        rating: 4.8,
        reviews: 22,
        isNew: false,
        badge: '',
        stock: 15,
        desc: 'Halka phulka cotton jhabla — roz pahnne ke liye best. Soft fabric, easy buttons. Garmi mein baby ko thanda rakhe.',
        createdAt: now,
      },
      {
        id: 3,
        name: 'Eid Sharara Set',
        cat: 'sharara',
        price: 2200,
        old: 2800,
        imageUrl: '/src/assets/images/prod_eid_sharara_1796364269980.jpg',
        motif: 'sharara',
        bg: 'bg-lav',
        sizes: ['2Y', '3Y', '4Y', '5Y'],
        colors: ['#D8D0FF', '#FFB6C1', '#FFFFFF'],
        rating: 5.0,
        reviews: 45,
        isNew: true,
        badge: 'Eid Special',
        stock: 4,
        desc: 'Eid ke liye complete sharara set — kurta, sharara aur dupatta. Gota kinari se sajaya hua. Apni bachi ko princess banao!',
        createdAt: now,
      },
      {
        id: 4,
        name: 'Ferozi Shalwar Kameez',
        cat: 'shalwar',
        price: 1100,
        old: null,
        imageUrl: '/src/assets/images/prod_shalwar_kameez_1796364270402.jpg',
        motif: 'shalwar',
        bg: 'bg-mint',
        sizes: ['1Y', '2Y', '3Y', '4Y', '5Y'],
        colors: ['#A8D8C8', '#FFFFFF', '#4FC3B0'],
        rating: 4.7,
        reviews: 17,
        isNew: false,
        badge: '',
        stock: 10,
        desc: 'Sooth aur aaram deh ferozi shalwar kameez. Embroidery neckline ke saath. Roz pehno ya mehfil mein — dono jagah perfect.',
        createdAt: now,
      },
      {
        id: 5,
        name: 'Lemon Yellow Frock',
        cat: 'frock',
        price: 1250,
        old: 1600,
        imageUrl: null,
        motif: 'frock',
        bg: 'bg-peach',
        sizes: ['1Y', '2Y', '3Y', '4Y', '5Y'],
        colors: ['#FFD700', '#FFFFFF', '#FFA500'],
        rating: 4.8,
        reviews: 29,
        isNew: false,
        badge: 'Sale',
        stock: 8,
        desc: 'Roshan pagoda frock — summer ke liye perfect. Lemon yellow color photos mein khoob nikalta hai. Light cotton fabric.',
        createdAt: now,
      },
      {
        id: 6,
        name: 'Ghaghra Choli Set',
        cat: 'ghaghra',
        price: 1800,
        old: null,
        imageUrl: '/src/assets/images/prod_ghaghra_choli_1796364270354.jpg',
        motif: 'ghaghra',
        bg: 'bg-rose',
        sizes: ['2Y', '3Y', '4Y', '5Y'],
        colors: ['#FFB6C1', '#FF1493', '#FFFFFF'],
        rating: 4.9,
        reviews: 31,
        isNew: true,
        badge: 'New',
        stock: 5,
        desc: 'Rajasthani style ghaghra choli — Pakistani culture ka khubsoorat mix. Party aur eid dono ke liye. Gota aur mirror work included.',
        createdAt: now,
      },
      {
        id: 7,
        name: 'White Lawn Jhabla',
        cat: 'jhabla',
        price: 700,
        old: 900,
        imageUrl: null,
        motif: 'jhabla',
        bg: 'bg-sky',
        sizes: ['1Y', '2Y'],
        colors: ['#FFFFFF', '#ADD8E6', '#F0F0F0'],
        rating: 4.6,
        reviews: 14,
        isNew: false,
        badge: 'Sale',
        stock: 18,
        desc: 'Pure white lawn jhabla — safed rang ki purity. Eid ka chand ho ya roz ka pahnna, yeh jhabla kabhi bhi fit baitha.',
        createdAt: now,
      },
      {
        id: 8,
        name: 'Mint Kurta Shalwar',
        cat: 'kurta',
        price: 1300,
        old: null,
        imageUrl: null,
        motif: 'kurta',
        bg: 'bg-mint',
        sizes: ['1Y', '2Y', '3Y', '4Y', '5Y'],
        colors: ['#A8D8C8', '#FFFFFF', '#2E8B6E'],
        rating: 4.8,
        reviews: 19,
        isNew: false,
        badge: '',
        stock: 9,
        desc: 'Mint green kurta shalwar — Pakistani tradition mein modern touch. Collar pe embroidery aur sleeves pe lace. Family functions ke liye.',
        createdAt: now,
      },
      {
        id: 9,
        name: 'Rani Pink Party Frock',
        cat: 'frock',
        price: 1600,
        old: 2000,
        imageUrl: null,
        motif: 'frock',
        bg: 'bg-rose',
        sizes: ['2Y', '3Y', '4Y', '5Y'],
        colors: ['#FF007F', '#FFB6C1', '#FFFFFF'],
        rating: 5.0,
        reviews: 52,
        isNew: true,
        badge: 'Premium',
        stock: 3,
        desc: 'Deep rani pink lehenga-style frock — birthday parties ke liye perfect. Hand embroidery aur net dupatta included. Limited stock!',
        createdAt: now,
      },
      {
        id: 10,
        name: 'Peach Shalwar Kameez',
        cat: 'shalwar',
        price: 950,
        old: null,
        imageUrl: null,
        motif: 'shalwar',
        bg: 'bg-peach',
        sizes: ['1Y', '2Y', '3Y', '4Y', '5Y'],
        colors: ['#FFCBA4', '#FF8C69', '#FFFFFF'],
        rating: 4.7,
        reviews: 11,
        isNew: false,
        badge: '',
        stock: 12,
        desc: 'Aaram deh peach colored shalwar kameez. School ke baad ya family outing ke liye. Machli waali sleeves — Karachi style!',
        createdAt: now,
      },
      {
        id: 11,
        name: 'Purple Ghaghra Set',
        cat: 'ghaghra',
        price: 2000,
        old: 2500,
        imageUrl: null,
        motif: 'ghaghra',
        bg: 'bg-lav',
        sizes: ['2Y', '3Y', '4Y', '5Y'],
        colors: ['#9B59B6', '#D8D0FF', '#FFFFFF'],
        rating: 4.9,
        reviews: 26,
        isNew: false,
        badge: 'Sale',
        stock: 6,
        desc: 'Shahi purple ghaghra choli — zara zyada roshan rang. Shadion aur eid mein sabki nazar apni bachi pe. Full flare ghaghra.',
        createdAt: now,
      },
      {
        id: 12,
        name: 'Sky Blue Jhabla Suit',
        cat: 'jhabla',
        price: 800,
        old: null,
        imageUrl: null,
        motif: 'jhabla',
        bg: 'bg-sky',
        sizes: ['1Y', '2Y', '3Y'],
        colors: ['#87CEEB', '#FFFFFF', '#4169E1'],
        rating: 4.6,
        reviews: 8,
        isNew: true,
        badge: 'New',
        stock: 16,
        desc: 'Halka neela jhabla 2-piece suit — everyday ke liye. Soft cotton. Ghar ya outing — dono ke liye aram deh.',
        createdAt: now,
      },
    ],
    orders: [],
    customOrders: [],
    users: [],
    adminConfig: {
      claimed: false,
      email: process.env.ADMIN_EMAIL || 'hafizm.behjat2008@gmail.com',
      name: 'Ammi & Studio Admin',
      passwordHash: null,
    },
    reviews: [
      {
        id: 'rev-1',
        productId: 1,
        userId: null,
        author: 'Fatima Azeem',
        city: 'Karachi, DHA',
        rating: 5,
        text: 'Meri beti ki 2nd birthday ke liye party frock mangwai — bilkul wahi mila jo chaahti thi! Quality laajawaab hai.',
        createdAt: now,
      },
      {
        id: 'rev-2',
        productId: 3,
        userId: null,
        author: 'Sara Raza',
        city: 'Karachi, Gulshan',
        rating: 5,
        text: 'Eid ke liye sharara set order kiya tha — itna sundar aaya! Packing bhi beautiful thi. Shukriya HomeBoutique!',
        createdAt: now,
      },
      {
        id: 'rev-3',
        productId: 2,
        userId: null,
        author: 'Mariam Khan',
        city: 'Lahore',
        rating: 5,
        text: 'Jhabla itna soft tha ke meri 1 saal ki bachchi ne poora din pehna. Custom color bhi bilkul sahi dia. Must buy!',
        createdAt: now,
      },
    ],
    subscribers: [],
    promoCodes: [
      {code: 'GULABI10', discountPercent: 10, active: true},
      {code: 'BABY15', discountPercent: 15, active: true},
      {code: 'KARACHI20', discountPercent: 20, active: true},
      {code: 'EID25', discountPercent: 25, active: true},
    ],
    siteSettings: createDefaultSiteSettings(),
  };
}

let pgPool: Pool | null = null;
let pgInitialized = false;
let pgFallbackActive = false;
let pgInitWarning: string | null = null;
let cachedJsonStore: StoreData | null = null;
let mutationQueue: Promise<unknown> = Promise.resolve();

function normalizeDatabaseUrl(raw: string): string {
  let s = raw.trim();
  if (s.startsWith('DATABASE_URL=')) {
    s = s.slice('DATABASE_URL='.length).trim();
  }
  if (s.startsWith('psql ')) {
    s = s.slice('psql '.length).trim();
  }
  if (
    (s.startsWith("'") && s.endsWith("'")) ||
    (s.startsWith('"') && s.endsWith('"'))
  ) {
    s = s.slice(1, -1).trim();
  }
  return s.replace(/^['"]+/, '').replace(/['"]+$/, '').trim();
}

export function isPostgresEnabled(): boolean {
  const raw = process.env.DATABASE_URL;
  return Boolean(raw && normalizeDatabaseUrl(raw) && !pgFallbackActive);
}

export function getDbStatus(): {
  mode: 'neon-postgres' | 'local-json' | 'local-json-fallback';
  warning: string | null;
} {
  if (isPostgresEnabled()) {
    return {mode: 'neon-postgres', warning: null};
  }
  if (pgFallbackActive) {
    return {mode: 'local-json-fallback', warning: pgInitWarning};
  }
  return {mode: 'local-json', warning: null};
}

function getPool(): Pool {
  if (pgPool) return pgPool;
  const cleanUrl = normalizeDatabaseUrl(process.env.DATABASE_URL || '');
  const parsed = new URL(cleanUrl);
  const sslMode = parsed.searchParams.get('sslmode');
  const isLocal =
    parsed.hostname === 'localhost' ||
    parsed.hostname === '127.0.0.1' ||
    sslMode === 'disable';

  parsed.searchParams.delete('channel_binding');
  parsed.searchParams.delete('sslmode');

  pgPool = new Pool({
    connectionString: parsed.toString(),
    ssl: isLocal ? false : {rejectUnauthorized: true},
    max: 5,
    idleTimeoutMillis: 30000,
    connectionTimeoutMillis: 10000,
  });

  return pgPool;
}

async function ensurePgSchema(client: PoolClient): Promise<void> {
  await client.query(`
    CREATE TABLE IF NOT EXISTS categories (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      icon TEXT NOT NULL,
      sort_order INTEGER NOT NULL DEFAULT 0
    );

    CREATE TABLE IF NOT EXISTS products (
      id INTEGER PRIMARY KEY,
      name TEXT NOT NULL,
      cat TEXT NOT NULL,
      price INTEGER NOT NULL,
      old_price INTEGER,
      image_url TEXT,
      motif TEXT NOT NULL,
      bg TEXT NOT NULL,
      sizes JSONB NOT NULL,
      colors JSONB NOT NULL,
      rating DOUBLE PRECISION NOT NULL DEFAULT 5.0,
      reviews INTEGER NOT NULL DEFAULT 0,
      is_new BOOLEAN NOT NULL DEFAULT FALSE,
      badge TEXT NOT NULL DEFAULT '',
      stock INTEGER NOT NULL DEFAULT 0,
      description TEXT NOT NULL,
      created_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS users (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      email TEXT UNIQUE NOT NULL,
      phone TEXT NOT NULL,
      city TEXT NOT NULL,
      address TEXT NOT NULL DEFAULT '',
      role TEXT NOT NULL DEFAULT 'customer',
      password_hash TEXT NOT NULL,
      wishlist JSONB NOT NULL DEFAULT '[]'::jsonb,
      created_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS orders (
      id TEXT PRIMARY KEY,
      user_id TEXT,
      order_date TEXT NOT NULL,
      name TEXT NOT NULL,
      phone TEXT NOT NULL,
      email TEXT NOT NULL DEFAULT '',
      city TEXT NOT NULL,
      address TEXT NOT NULL,
      payment TEXT NOT NULL,
      items JSONB NOT NULL,
      subtotal INTEGER NOT NULL,
      shipping INTEGER NOT NULL,
      discount INTEGER NOT NULL DEFAULT 0,
      promo_code TEXT,
      total INTEGER NOT NULL,
      status TEXT NOT NULL,
      created_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS custom_orders (
      id TEXT PRIMARY KEY,
      user_id TEXT,
      name TEXT NOT NULL,
      phone TEXT NOT NULL,
      email TEXT NOT NULL DEFAULT '',
      size TEXT NOT NULL,
      type TEXT NOT NULL,
      color TEXT NOT NULL,
      description TEXT NOT NULL,
      city TEXT NOT NULL,
      budget TEXT NOT NULL,
      imgurl TEXT NOT NULL DEFAULT '',
      status TEXT NOT NULL,
      quoted_price INTEGER,
      admin_notes TEXT NOT NULL DEFAULT '',
      created_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS reviews (
      id TEXT PRIMARY KEY,
      product_id INTEGER NOT NULL,
      user_id TEXT,
      author TEXT NOT NULL,
      city TEXT NOT NULL,
      rating INTEGER NOT NULL,
      text TEXT NOT NULL,
      created_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS subscribers (
      id TEXT PRIMARY KEY,
      email TEXT UNIQUE NOT NULL,
      created_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS promo_codes (
      code TEXT PRIMARY KEY,
      discount_percent INTEGER NOT NULL,
      active BOOLEAN NOT NULL DEFAULT TRUE
    );

    CREATE TABLE IF NOT EXISTS admin_config (
      id INTEGER PRIMARY KEY DEFAULT 1,
      claimed BOOLEAN NOT NULL DEFAULT FALSE,
      email TEXT NOT NULL,
      name TEXT NOT NULL,
      password_hash TEXT
    );

    CREATE TABLE IF NOT EXISTS site_settings (
      id INTEGER PRIMARY KEY DEFAULT 1,
      brand_name TEXT NOT NULL,
      tagline TEXT NOT NULL,
      phone TEXT NOT NULL,
      whatsapp_number TEXT NOT NULL,
      email TEXT NOT NULL,
      location TEXT NOT NULL,
      payment_summary TEXT NOT NULL,
      copyright_text TEXT NOT NULL
    );
  `);
}

async function seedPgIfEmpty(client: PoolClient): Promise<void> {
  const initial = createInitialData();

  const catRes = await client.query<{cnt: string}>(
    'SELECT COUNT(*)::text AS cnt FROM categories',
  );
  if (Number(catRes.rows[0]?.cnt || 0) === 0) {
    for (let i = 0; i < initial.categories.length; i += 1) {
      const c = initial.categories[i];
      await client.query(
        `INSERT INTO categories (id, name, icon, sort_order)
         VALUES ($1, $2, $3, $4)
         ON CONFLICT (id) DO NOTHING`,
        [c.id, c.name, c.icon, i],
      );
    }
  }

  const prodRes = await client.query<{cnt: string}>(
    'SELECT COUNT(*)::text AS cnt FROM products',
  );
  if (Number(prodRes.rows[0]?.cnt || 0) === 0) {
    for (const p of initial.products) {
      await client.query(
        `INSERT INTO products (
           id, name, cat, price, old_price, image_url, motif, bg, sizes, colors,
           rating, reviews, is_new, badge, stock, description, created_at
         ) VALUES (
           $1, $2, $3, $4, $5, $6, $7, $8, $9::jsonb, $10::jsonb,
           $11, $12, $13, $14, $15, $16, $17
         ) ON CONFLICT (id) DO NOTHING`,
        [
          p.id,
          p.name,
          p.cat,
          p.price,
          p.old,
          p.imageUrl,
          p.motif,
          p.bg,
          JSON.stringify(p.sizes),
          JSON.stringify(p.colors),
          p.rating,
          p.reviews,
          p.isNew,
          p.badge,
          p.stock,
          p.desc,
          p.createdAt,
        ],
      );
    }

    for (const r of initial.reviews) {
      await client.query(
        `INSERT INTO reviews (id, product_id, user_id, author, city, rating, text, created_at)
         VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
         ON CONFLICT (id) DO NOTHING`,
        [r.id, r.productId, r.userId, r.author, r.city, r.rating, r.text, r.createdAt],
      );
    }
  }

  const promoRes = await client.query<{cnt: string}>(
    'SELECT COUNT(*)::text AS cnt FROM promo_codes',
  );
  if (Number(promoRes.rows[0]?.cnt || 0) === 0) {
    for (const promo of initial.promoCodes) {
      await client.query(
        `INSERT INTO promo_codes (code, discount_percent, active)
         VALUES ($1, $2, $3)
         ON CONFLICT (code) DO NOTHING`,
        [promo.code, promo.discountPercent, promo.active],
      );
    }
  }

  await client.query(
    `INSERT INTO admin_config (id, claimed, email, name, password_hash)
     VALUES (1, $1, $2, $3, $4)
     ON CONFLICT (id) DO NOTHING`,
    [
      initial.adminConfig.claimed,
      initial.adminConfig.email,
      initial.adminConfig.name,
      initial.adminConfig.passwordHash,
    ],
  );

  await client.query(
    `INSERT INTO site_settings (
       id, brand_name, tagline, phone, whatsapp_number, email, location,
       payment_summary, copyright_text
     ) VALUES (1, $1, $2, $3, $4, $5, $6, $7, $8)
     ON CONFLICT (id) DO NOTHING`,
    [
      initial.siteSettings.brandName,
      initial.siteSettings.tagline,
      initial.siteSettings.phone,
      initial.siteSettings.whatsappNumber,
      initial.siteSettings.email,
      initial.siteSettings.location,
      initial.siteSettings.paymentSummary,
      initial.siteSettings.copyrightText,
    ],
  );

  // Migrate legacy default GulabiDupatta brand strings if still unmodified
  await client.query(
    `UPDATE site_settings
     SET brand_name = CASE WHEN brand_name = 'GulabiDupatta' THEN 'HomeBoutique' ELSE brand_name END,
         copyright_text = CASE WHEN copyright_text = 'GulabiDupatta · Handmade Babywear Karachi' THEN 'HomeBoutique · Handmade Babywear Karachi' ELSE copyright_text END
     WHERE id = 1`,
  );
  await client.query(
    `UPDATE reviews
     SET text = 'Eid ke liye sharara set order kiya tha — itna sundar aaya! Packing bhi beautiful thi. Shukriya HomeBoutique!'
     WHERE id = 'rev-2' AND text LIKE '%Shukriya GulabiDupatta!%'`,
  );
}

async function readStoreFromPg(queryable: Pool | PoolClient): Promise<StoreData> {
  const [
    catRes,
    prodRes,
    orderRes,
    customRes,
    userRes,
    adminRes,
    reviewRes,
    subRes,
    promoRes,
    settingsRes,
  ] = await Promise.all([
    queryable.query('SELECT id, name, icon FROM categories ORDER BY sort_order ASC'),
    queryable.query(
      `SELECT id, name, cat, price, old_price, image_url, motif, bg, sizes, colors,
              rating, reviews, is_new, badge, stock, description, created_at
       FROM products
       ORDER BY created_at DESC, id ASC`,
    ),
    queryable.query(
      `SELECT id, user_id, order_date, name, phone, email, city, address, payment,
              items, subtotal, shipping, discount, promo_code, total, status, created_at
       FROM orders
       ORDER BY created_at DESC`,
    ),
    queryable.query(
      `SELECT id, user_id, name, phone, email, size, type, color, description, city,
              budget, imgurl, status, quoted_price, admin_notes, created_at
       FROM custom_orders
       ORDER BY created_at DESC`,
    ),
    queryable.query(
      `SELECT id, name, email, phone, city, address, role, password_hash, wishlist, created_at
       FROM users
       ORDER BY created_at DESC`,
    ),
    queryable.query(
      'SELECT claimed, email, name, password_hash FROM admin_config WHERE id = 1',
    ),
    queryable.query(
      `SELECT id, product_id, user_id, author, city, rating, text, created_at
       FROM reviews
       ORDER BY created_at DESC`,
    ),
    queryable.query(
      'SELECT id, email, created_at FROM subscribers ORDER BY created_at DESC',
    ),
    queryable.query(
      'SELECT code, discount_percent, active FROM promo_codes ORDER BY code ASC',
    ),
    queryable.query(
      `SELECT brand_name, tagline, phone, whatsapp_number, email, location,
              payment_summary, copyright_text
       FROM site_settings WHERE id = 1`,
    ),
  ]);

  const categories: CategoryRecord[] = catRes.rows.map((r) => ({
    id: String(r.id),
    name: String(r.name),
    icon: String(r.icon),
  }));

  const products: ProductRecord[] = prodRes.rows.map((r) => ({
    id: Number(r.id),
    name: String(r.name),
    cat: String(r.cat),
    price: Number(r.price),
    old: r.old_price === null ? null : Number(r.old_price),
    imageUrl: r.image_url ? String(r.image_url) : null,
    motif: String(r.motif),
    bg: String(r.bg),
    sizes: Array.isArray(r.sizes) ? r.sizes.map(String) : [],
    colors: Array.isArray(r.colors) ? r.colors.map(String) : [],
    rating: Number(r.rating),
    reviews: Number(r.reviews),
    isNew: Boolean(r.is_new),
    badge: String(r.badge || ''),
    stock: Number(r.stock),
    desc: String(r.description),
    createdAt: String(r.created_at),
  }));

  const orders: OrderRecord[] = orderRes.rows.map((r) => ({
    id: String(r.id),
    userId: r.user_id ? String(r.user_id) : null,
    date: String(r.order_date),
    name: String(r.name),
    phone: String(r.phone),
    email: String(r.email || ''),
    city: String(r.city),
    address: String(r.address),
    payment: String(r.payment),
    items: Array.isArray(r.items) ? r.items : [],
    subtotal: Number(r.subtotal),
    shipping: Number(r.shipping),
    discount: Number(r.discount),
    promoCode: r.promo_code ? String(r.promo_code) : null,
    total: Number(r.total),
    status: r.status,
    createdAt: String(r.created_at),
  }));

  const customOrders: CustomOrderRecord[] = customRes.rows.map((r) => ({
    id: String(r.id),
    userId: r.user_id ? String(r.user_id) : null,
    name: String(r.name),
    phone: String(r.phone),
    email: String(r.email || ''),
    size: String(r.size),
    type: String(r.type),
    color: String(r.color),
    desc: String(r.description),
    city: String(r.city),
    budget: String(r.budget),
    imgurl: String(r.imgurl || ''),
    status: r.status,
    quotedPrice: r.quoted_price === null ? null : Number(r.quoted_price),
    adminNotes: String(r.admin_notes || ''),
    createdAt: String(r.created_at),
  }));

  const users: UserRecord[] = userRes.rows.map((r) => ({
    id: String(r.id),
    name: String(r.name),
    email: String(r.email),
    phone: String(r.phone),
    city: String(r.city),
    address: String(r.address || ''),
    role: r.role === 'admin' ? 'admin' : 'customer',
    passwordHash: String(r.password_hash),
    wishlist: Array.isArray(r.wishlist) ? r.wishlist.map(Number) : [],
    createdAt: String(r.created_at),
  }));

  const adminRow = adminRes.rows[0];
  const adminConfig: AdminConfigRecord = adminRow
    ? {
        claimed: Boolean(adminRow.claimed),
        email: String(adminRow.email),
        name: String(adminRow.name),
        passwordHash: adminRow.password_hash ? String(adminRow.password_hash) : null,
      }
    : {
        claimed: false,
        email: process.env.ADMIN_EMAIL || 'hafizm.behjat2008@gmail.com',
        name: 'Ammi & Studio Admin',
        passwordHash: null,
      };

  const reviews: ReviewRecord[] = reviewRes.rows.map((r) => ({
    id: String(r.id),
    productId: Number(r.product_id),
    userId: r.user_id ? String(r.user_id) : null,
    author: String(r.author),
    city: String(r.city),
    rating: Number(r.rating),
    text: String(r.text),
    createdAt: String(r.created_at),
  }));

  const subscribers: SubscriberRecord[] = subRes.rows.map((r) => ({
    id: String(r.id),
    email: String(r.email),
    createdAt: String(r.created_at),
  }));

  const promoCodes: PromoCodeRecord[] = promoRes.rows.map((r) => ({
    code: String(r.code),
    discountPercent: Number(r.discount_percent),
    active: Boolean(r.active),
  }));

  const settingsRow = settingsRes.rows[0];
  const siteSettings: SiteSettingsRecord = settingsRow
    ? {
        brandName: String(settingsRow.brand_name),
        tagline: String(settingsRow.tagline),
        phone: String(settingsRow.phone),
        whatsappNumber: String(settingsRow.whatsapp_number),
        email: String(settingsRow.email),
        location: String(settingsRow.location),
        paymentSummary: String(settingsRow.payment_summary),
        copyrightText: String(settingsRow.copyright_text),
      }
    : createDefaultSiteSettings();

  return {
    categories,
    products,
    orders,
    customOrders,
    users,
    adminConfig,
    reviews,
    subscribers,
    promoCodes,
    siteSettings,
  };
}

async function syncPgChanges(
  client: PoolClient,
  before: StoreData,
  after: StoreData,
): Promise<void> {
  if (JSON.stringify(before.products) !== JSON.stringify(after.products)) {
    const beforeIds = new Set(before.products.map((p) => p.id));
    const afterIds = new Set(after.products.map((p) => p.id));
    for (const id of beforeIds) {
      if (!afterIds.has(id)) {
        await client.query('DELETE FROM products WHERE id = $1', [id]);
      }
    }
    const beforeMap = new Map(before.products.map((p) => [p.id, JSON.stringify(p)]));
    for (const p of after.products) {
      if (beforeMap.get(p.id) !== JSON.stringify(p)) {
        await client.query(
          `INSERT INTO products (
             id, name, cat, price, old_price, image_url, motif, bg, sizes, colors,
             rating, reviews, is_new, badge, stock, description, created_at
           ) VALUES (
             $1, $2, $3, $4, $5, $6, $7, $8, $9::jsonb, $10::jsonb,
             $11, $12, $13, $14, $15, $16, $17
           )
           ON CONFLICT (id) DO UPDATE SET
             name = EXCLUDED.name,
             cat = EXCLUDED.cat,
             price = EXCLUDED.price,
             old_price = EXCLUDED.old_price,
             image_url = EXCLUDED.image_url,
             motif = EXCLUDED.motif,
             bg = EXCLUDED.bg,
             sizes = EXCLUDED.sizes,
             colors = EXCLUDED.colors,
             rating = EXCLUDED.rating,
             reviews = EXCLUDED.reviews,
             is_new = EXCLUDED.is_new,
             badge = EXCLUDED.badge,
             stock = EXCLUDED.stock,
             description = EXCLUDED.description,
             created_at = EXCLUDED.created_at`,
          [
            p.id,
            p.name,
            p.cat,
            p.price,
            p.old,
            p.imageUrl,
            p.motif,
            p.bg,
            JSON.stringify(p.sizes),
            JSON.stringify(p.colors),
            p.rating,
            p.reviews,
            p.isNew,
            p.badge,
            p.stock,
            p.desc,
            p.createdAt,
          ],
        );
      }
    }
  }

  if (JSON.stringify(before.orders) !== JSON.stringify(after.orders)) {
    const beforeMap = new Map(before.orders.map((o) => [o.id, JSON.stringify(o)]));
    for (const o of after.orders) {
      if (beforeMap.get(o.id) !== JSON.stringify(o)) {
        await client.query(
          `INSERT INTO orders (
             id, user_id, order_date, name, phone, email, city, address, payment,
             items, subtotal, shipping, discount, promo_code, total, status, created_at
           ) VALUES (
             $1, $2, $3, $4, $5, $6, $7, $8, $9,
             $10::jsonb, $11, $12, $13, $14, $15, $16, $17
           )
           ON CONFLICT (id) DO UPDATE SET
             status = EXCLUDED.status,
             items = EXCLUDED.items,
             subtotal = EXCLUDED.subtotal,
             shipping = EXCLUDED.shipping,
             discount = EXCLUDED.discount,
             promo_code = EXCLUDED.promo_code,
             total = EXCLUDED.total`,
          [
            o.id,
            o.userId,
            o.date,
            o.name,
            o.phone,
            o.email,
            o.city,
            o.address,
            o.payment,
            JSON.stringify(o.items),
            o.subtotal,
            o.shipping,
            o.discount,
            o.promoCode,
            o.total,
            o.status,
            o.createdAt,
          ],
        );
      }
    }
  }

  if (JSON.stringify(before.customOrders) !== JSON.stringify(after.customOrders)) {
    const beforeMap = new Map(before.customOrders.map((c) => [c.id, JSON.stringify(c)]));
    for (const c of after.customOrders) {
      if (beforeMap.get(c.id) !== JSON.stringify(c)) {
        await client.query(
          `INSERT INTO custom_orders (
             id, user_id, name, phone, email, size, type, color, description, city,
             budget, imgurl, status, quoted_price, admin_notes, created_at
           ) VALUES (
             $1, $2, $3, $4, $5, $6, $7, $8, $9, $10,
             $11, $12, $13, $14, $15, $16
           )
           ON CONFLICT (id) DO UPDATE SET
             status = EXCLUDED.status,
             quoted_price = EXCLUDED.quoted_price,
             admin_notes = EXCLUDED.admin_notes`,
          [
            c.id,
            c.userId,
            c.name,
            c.phone,
            c.email,
            c.size,
            c.type,
            c.color,
            c.desc,
            c.city,
            c.budget,
            c.imgurl,
            c.status,
            c.quotedPrice,
            c.adminNotes,
            c.createdAt,
          ],
        );
      }
    }
  }

  if (JSON.stringify(before.users) !== JSON.stringify(after.users)) {
    const beforeMap = new Map(before.users.map((u) => [u.id, JSON.stringify(u)]));
    for (const u of after.users) {
      if (beforeMap.get(u.id) !== JSON.stringify(u)) {
        await client.query(
          `INSERT INTO users (
             id, name, email, phone, city, address, role, password_hash, wishlist, created_at
           ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9::jsonb, $10)
           ON CONFLICT (id) DO UPDATE SET
             name = EXCLUDED.name,
             phone = EXCLUDED.phone,
             city = EXCLUDED.city,
             address = EXCLUDED.address,
             wishlist = EXCLUDED.wishlist`,
          [
            u.id,
            u.name,
            u.email,
            u.phone,
            u.city,
            u.address,
            u.role,
            u.passwordHash,
            JSON.stringify(u.wishlist),
            u.createdAt,
          ],
        );
      }
    }
  }

  if (JSON.stringify(before.reviews) !== JSON.stringify(after.reviews)) {
    const beforeIds = new Set(before.reviews.map((r) => r.id));
    for (const r of after.reviews) {
      if (!beforeIds.has(r.id)) {
        await client.query(
          `INSERT INTO reviews (id, product_id, user_id, author, city, rating, text, created_at)
           VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
           ON CONFLICT (id) DO NOTHING`,
          [r.id, r.productId, r.userId, r.author, r.city, r.rating, r.text, r.createdAt],
        );
      }
    }
  }

  if (JSON.stringify(before.subscribers) !== JSON.stringify(after.subscribers)) {
    const beforeIds = new Set(before.subscribers.map((s) => s.id));
    for (const sub of after.subscribers) {
      if (!beforeIds.has(sub.id)) {
        await client.query(
          `INSERT INTO subscribers (id, email, created_at)
           VALUES ($1, $2, $3)
           ON CONFLICT (email) DO NOTHING`,
          [sub.id, sub.email, sub.createdAt],
        );
      }
    }
  }

  if (JSON.stringify(before.adminConfig) !== JSON.stringify(after.adminConfig)) {
    await client.query(
      `INSERT INTO admin_config (id, claimed, email, name, password_hash)
       VALUES (1, $1, $2, $3, $4)
       ON CONFLICT (id) DO UPDATE SET
         claimed = EXCLUDED.claimed,
         email = EXCLUDED.email,
         name = EXCLUDED.name,
         password_hash = EXCLUDED.password_hash`,
      [
        after.adminConfig.claimed,
        after.adminConfig.email,
        after.adminConfig.name,
        after.adminConfig.passwordHash,
      ],
    );
  }

  if (JSON.stringify(before.siteSettings) !== JSON.stringify(after.siteSettings)) {
    await client.query(
      `INSERT INTO site_settings (
         id, brand_name, tagline, phone, whatsapp_number, email, location,
         payment_summary, copyright_text
       ) VALUES (1, $1, $2, $3, $4, $5, $6, $7, $8)
       ON CONFLICT (id) DO UPDATE SET
         brand_name = EXCLUDED.brand_name,
         tagline = EXCLUDED.tagline,
         phone = EXCLUDED.phone,
         whatsapp_number = EXCLUDED.whatsapp_number,
         email = EXCLUDED.email,
         location = EXCLUDED.location,
         payment_summary = EXCLUDED.payment_summary,
         copyright_text = EXCLUDED.copyright_text`,
      [
        after.siteSettings.brandName,
        after.siteSettings.tagline,
        after.siteSettings.phone,
        after.siteSettings.whatsappNumber,
        after.siteSettings.email,
        after.siteSettings.location,
        after.siteSettings.paymentSummary,
        after.siteSettings.copyrightText,
      ],
    );
  }
}

function writeJsonAtomic(data: StoreData): void {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, {recursive: true});
  }
  const tmpPath = `${STORE_PATH}.${process.pid}.tmp`;
  fs.writeFileSync(tmpPath, JSON.stringify(data, null, 2), 'utf8');
  fs.renameSync(tmpPath, STORE_PATH);
}

function ensureJsonStore(): StoreData {
  if (cachedJsonStore) return cachedJsonStore;

  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, {recursive: true});
  }

  if (!fs.existsSync(STORE_PATH)) {
    const initial = createInitialData();
    writeJsonAtomic(initial);
    cachedJsonStore = initial;
    return cachedJsonStore;
  }

  try {
    const raw = fs.readFileSync(STORE_PATH, 'utf8');
    const parsed = JSON.parse(raw) as StoreData;
    let changed = false;
    if (!parsed.siteSettings) {
      parsed.siteSettings = createDefaultSiteSettings();
      changed = true;
    } else {
      if (parsed.siteSettings.brandName === 'GulabiDupatta') {
        parsed.siteSettings.brandName = 'HomeBoutique';
        changed = true;
      }
      if (parsed.siteSettings.copyrightText === 'GulabiDupatta · Handmade Babywear Karachi') {
        parsed.siteSettings.copyrightText = 'HomeBoutique · Handmade Babywear Karachi';
        changed = true;
      }
    }
    if (Array.isArray(parsed.reviews)) {
      const rev2 = parsed.reviews.find((r) => r.id === 'rev-2');
      if (rev2 && rev2.text.includes('Shukriya GulabiDupatta!')) {
        rev2.text = rev2.text.replace('Shukriya GulabiDupatta!', 'Shukriya HomeBoutique!');
        changed = true;
      }
    }
    if (changed) {
      writeJsonAtomic(parsed);
    }
    cachedJsonStore = parsed;
    return cachedJsonStore;
  } catch {
    const initial = createInitialData();
    writeJsonAtomic(initial);
    cachedJsonStore = initial;
    return cachedJsonStore;
  }
}

export async function initStore(): Promise<void> {
  if (!isPostgresEnabled()) {
    ensureJsonStore();
    return;
  }

  if (pgInitialized) return;

  try {
    const pool = getPool();
    const client = await pool.connect();
    try {
      await client.query('BEGIN');
      await ensurePgSchema(client);
      await seedPgIfEmpty(client);
      await client.query('COMMIT');
      pgInitialized = true;
      pgFallbackActive = false;
      pgInitWarning = null;
    } catch (err) {
      await client.query('ROLLBACK').catch(() => {});
      throw err;
    } finally {
      client.release();
    }
  } catch (err) {
    const msg = err instanceof Error ? err.message : 'Postgres connection failed';
    pgFallbackActive = true;
    pgInitWarning = msg;
    await pgPool?.end().catch(() => {});
    pgPool = null;
    console.warn(
      `[DB] Neon Postgres unavailable (${msg}). Falling back to local JSON store. Verify DATABASE_URL in Secrets.`,
    );
    ensureJsonStore();
  }
}

export async function getStore(): Promise<StoreData> {
  if (!isPostgresEnabled()) {
    return ensureJsonStore();
  }
  if (!pgInitialized) {
    await initStore();
  }
  return readStoreFromPg(getPool());
}

export function mutateStore<T>(fn: (store: StoreData) => T): Promise<T> {
  const run = mutationQueue.then(async () => {
    if (!isPostgresEnabled()) {
      const store = ensureJsonStore();
      const result = fn(store);
      writeJsonAtomic(store);
      return result;
    }

    if (!pgInitialized) {
      await initStore();
    }

    const client = await getPool().connect();
    try {
      await client.query('BEGIN');
      const before = await readStoreFromPg(client);
      const working = structuredClone(before);
      const result = fn(working);
      await syncPgChanges(client, before, working);
      await client.query('COMMIT');
      return result;
    } catch (err) {
      await client.query('ROLLBACK').catch(() => {});
      throw err;
    } finally {
      client.release();
    }
  });

  mutationQueue = run.then(
    () => undefined,
    () => undefined,
  );

  return run;
}
