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

export interface Category {
  id: string;
  name: string;
  icon: string;
  count: number;
}

export interface Product {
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

export interface CartItem {
  key: string;
  pid: number;
  name: string;
  size: string;
  color: string;
  qty: number;
  price: number;
  imageUrl: string | null;
  bg: string;
}

export interface OrderItem {
  pid: number;
  name: string;
  size: string;
  color: string;
  qty: number;
  price: number;
  imageUrl: string | null;
  bg: string;
}

export interface Order {
  id: string;
  userId: string | null;
  date: string;
  name: string;
  phone: string;
  email: string;
  city: string;
  address: string;
  payment: string;
  items: OrderItem[];
  subtotal: number;
  shipping: number;
  discount: number;
  promoCode: string | null;
  total: number;
  status: OrderStatus;
  createdAt: string;
}

export interface CustomOrder {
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

export interface UserProfile {
  id: string;
  name: string;
  email: string;
  phone: string;
  city: string;
  address: string;
  role: UserRole;
  wishlist: number[];
  createdAt: string;
}

export interface Review {
  id: string;
  productId: number;
  userId: string | null;
  author: string;
  city: string;
  rating: number;
  text: string;
  createdAt: string;
}

export interface AdminStatusInfo {
  configured: boolean;
  needsSetup: boolean;
  envLocked: boolean;
  defaultEmail: string;
}

export interface AdminOverviewStats {
  totalRevenue: number;
  totalOrders: number;
  pendingOrders: number;
  customOrdersCount: number;
  pendingCustomOrders: number;
  totalProducts: number;
  lowStockCount: number;
  customersCount: number;
  subscribersCount: number;
}

export interface AdminCustomerRow {
  id: string;
  name: string;
  email: string;
  phone: string;
  city: string;
  ordersCount: number;
  createdAt: string;
}

export interface SubscriberRow {
  id: string;
  email: string;
  createdAt: string;
}

export interface SiteSettings {
  brandName: string;
  tagline: string;
  phone: string;
  whatsappNumber: string;
  email: string;
  location: string;
  paymentSummary: string;
  copyrightText: string;
}
