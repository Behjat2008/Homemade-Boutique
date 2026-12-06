export type UserRole = 'customer' | 'admin';

export type OrderStatus =
  | 'Processing'
  | 'Confirmed'
  | 'Stitching'
  | 'Shipped'
  | 'Delivered'
  | 'Cancelled';

export type CustomOrderStatus =
  | 'Pending Review'
  | 'Quoted'
  | 'In Stitching'
  | 'Ready'
  | 'Delivered'
  | 'Cancelled';

export interface CategoryRecord {
  id: string;
  name: string;
  icon: string;
}

export interface ProductRecord {
  id: number;
  name: string;
  cat: string;
  price: number;
  old: number | null;
  imageUrl: string | null;
  motif: string;
  bg: string;
  sizes: string[];
  colors: string[];
  rating: number;
  reviews: number;
  isNew: boolean;
  badge: string;
  stock: number;
  desc: string;
  createdAt: string;
}

export interface OrderItemRecord {
  pid: number;
  name: string;
  size: string;
  color: string;
  qty: number;
  price: number;
  imageUrl: string | null;
  bg: string;
}

export interface OrderRecord {
  id: string;
  userId: string | null;
  date: string;
  name: string;
  phone: string;
  email: string;
  city: string;
  address: string;
  payment: string;
  items: OrderItemRecord[];
  subtotal: number;
  shipping: number;
  discount: number;
  promoCode: string | null;
  total: number;
  status: OrderStatus;
  createdAt: string;
}

export interface CustomOrderRecord {
  id: string;
  userId: string | null;
  name: string;
  phone: string;
  email: string;
  size: string;
  type: string;
  color: string;
  desc: string;
  city: string;
  budget: string;
  imgurl: string;
  status: CustomOrderStatus;
  quotedPrice: number | null;
  adminNotes: string;
  createdAt: string;
}

export interface UserRecord {
  id: string;
  name: string;
  email: string;
  phone: string;
  city: string;
  address: string;
  role: UserRole;
  passwordHash: string;
  wishlist: number[];
  createdAt: string;
}

export interface AdminConfigRecord {
  claimed: boolean;
  email: string;
  name: string;
  passwordHash: string | null;
}

export interface ReviewRecord {
  id: string;
  productId: number;
  userId: string | null;
  author: string;
  city: string;
  rating: number;
  text: string;
  createdAt: string;
}

export interface SubscriberRecord {
  id: string;
  email: string;
  createdAt: string;
}

export interface PromoCodeRecord {
  code: string;
  discountPercent: number;
  active: boolean;
}

export interface SiteSettingsRecord {
  brandName: string;
  tagline: string;
  phone: string;
  whatsappNumber: string;
  email: string;
  location: string;
  paymentSummary: string;
  copyrightText: string;
}

export interface StoreData {
  categories: CategoryRecord[];
  products: ProductRecord[];
  orders: OrderRecord[];
  customOrders: CustomOrderRecord[];
  users: UserRecord[];
  adminConfig: AdminConfigRecord;
  reviews: ReviewRecord[];
  subscribers: SubscriberRecord[];
  promoCodes: PromoCodeRecord[];
  siteSettings: SiteSettingsRecord;
}
