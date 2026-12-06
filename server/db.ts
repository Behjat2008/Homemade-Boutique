import fs from 'node:fs';
import path from 'node:path';
import type {StoreData} from './types.ts';

const DATA_DIR = path.resolve(process.cwd(), 'data');
const STORE_PATH = path.join(DATA_DIR, 'store.json');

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
        text: 'Eid ke liye sharara set order kiya tha — itna sundar aaya! Packing bhi beautiful thi. Shukriya GulabiDupatta!',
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

export function createDefaultSiteSettings() {
  return {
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
}

let cachedStore: StoreData | null = null;

function ensureStore(): StoreData {
  if (cachedStore) return cachedStore;

  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, {recursive: true});
  }

  if (!fs.existsSync(STORE_PATH)) {
    const initial = createInitialData();
    writeStoreAtomic(initial);
    cachedStore = initial;
    return cachedStore;
  }

  try {
    const raw = fs.readFileSync(STORE_PATH, 'utf8');
    const parsed = JSON.parse(raw) as StoreData;
    if (!parsed.siteSettings) {
      parsed.siteSettings = createDefaultSiteSettings();
      writeStoreAtomic(parsed);
    }
    cachedStore = parsed;
    return cachedStore;
  } catch {
    const initial = createInitialData();
    writeStoreAtomic(initial);
    cachedStore = initial;
    return cachedStore;
  }
}

function writeStoreAtomic(data: StoreData): void {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, {recursive: true});
  }
  const tmpPath = `${STORE_PATH}.${process.pid}.tmp`;
  fs.writeFileSync(tmpPath, JSON.stringify(data, null, 2), 'utf8');
  fs.renameSync(tmpPath, STORE_PATH);
}

export function getStore(): StoreData {
  return ensureStore();
}

export function mutateStore<T>(fn: (store: StoreData) => T): T {
  const store = ensureStore();
  const result = fn(store);
  writeStoreAtomic(store);
  return result;
}
