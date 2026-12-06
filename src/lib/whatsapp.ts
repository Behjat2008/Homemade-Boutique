import type {CartItem, Order} from '../types';

export const WHATSAPP_NUMBER = '923452667310';
export const OWNER_EMAIL = 'muhammadbehjat369@gmail.com';

export function buildWhatsAppUrl(
  message: string,
  whatsappNumber = WHATSAPP_NUMBER,
): string {
  const cleanNumber = (whatsappNumber || WHATSAPP_NUMBER).replace(/\D/g, '') || WHATSAPP_NUMBER;
  return `https://wa.me/${cleanNumber}?text=${encodeURIComponent(message)}`;
}

export function getDirectWhatsAppUrl(whatsappNumber = WHATSAPP_NUMBER): string {
  return buildWhatsAppUrl(
    'Assalam o Alaikum! GulabiDupatta se baby clothes ke baare mein jaanna chahta/chahti hoon.',
    whatsappNumber,
  );
}

export function getCartWhatsAppUrl(
  cart: CartItem[],
  whatsappNumber = WHATSAPP_NUMBER,
): string {
  const subtotal = cart.reduce((s, i) => s + i.price * i.qty, 0);
  const shipping = subtotal >= 2000 ? 0 : 200;
  const total = subtotal + shipping;
  let msg = `*GulabiDupatta — Cart Order*\n\n`;
  cart.forEach((i) => {
    msg += `- ${i.name} (Size: ${i.size}) x ${i.qty} = Rs ${(i.price * i.qty).toLocaleString()}\n`;
  });
  msg += `\nSubtotal: Rs ${subtotal.toLocaleString()}`;
  msg += `\nShipping: ${shipping === 0 ? 'FREE' : `Rs ${shipping}`}`;
  msg += `\n*Total: Rs ${total.toLocaleString()}*`;
  msg += `\n\nMujhe yeh order karna hai. Delivery details share karein.`;
  return buildWhatsAppUrl(msg, whatsappNumber);
}

export function getProductWhatsAppUrl(
  productName: string,
  size: string,
  price: number,
  whatsappNumber = WHATSAPP_NUMBER,
): string {
  const msg =
    `*GulabiDupatta — Direct Order*\n\n` +
    `- *${productName}*\n` +
    `- Size: ${size}\n` +
    `- Price: Rs ${price.toLocaleString()}\n\n` +
    `Mujhe yeh order karna hai. Apna address aur availability batayein.`;
  return buildWhatsAppUrl(msg, whatsappNumber);
}

export function getOrderWhatsAppUrl(
  order: Order,
  whatsappNumber = WHATSAPP_NUMBER,
): string {
  let msg = `*GulabiDupatta — Order #${order.id}*\n\n`;
  msg += `Naam: ${order.name}\n`;
  msg += `Phone: ${order.phone}\n`;
  msg += `City: ${order.city}\n`;
  msg += `Address: ${order.address}\n\n`;
  msg += `*Items:*\n`;
  order.items.forEach((i) => {
    msg += `- ${i.name} (${i.size}) x ${i.qty} = Rs ${(i.price * i.qty).toLocaleString()}\n`;
  });
  msg += `\nSubtotal: Rs ${order.subtotal.toLocaleString()}`;
  if (order.discount > 0) {
    msg += `\nDiscount: -Rs ${order.discount.toLocaleString()}`;
  }
  msg += `\nShipping: ${order.shipping === 0 ? 'FREE' : `Rs ${order.shipping}`}`;
  msg += `\n*Total: Rs ${order.total.toLocaleString()}*`;
  msg += `\nPayment: ${order.payment}`;
  msg += `\nStatus: ${order.status}`;
  return buildWhatsAppUrl(msg, whatsappNumber);
}

export function getCustomWhatsAppUrl(
  data: {
    name: string;
    type: string;
    size: string;
    color: string;
    desc: string;
    city?: string;
  },
  whatsappNumber = WHATSAPP_NUMBER,
): string {
  const msg =
    `*GulabiDupatta — Custom Design Order*\n\n` +
    `Naam: ${data.name || 'Customer'}\n` +
    `Dress Type: ${data.type || 'Dress'}\n` +
    `Size (Umar): ${data.size || '-'}\n` +
    `Color: ${data.color || '-'}\n` +
    (data.city ? `City: ${data.city}\n` : '') +
    `Design Details: ${data.desc || '-'}\n\n` +
    `Yeh custom dress design order karna hai.`;
  return buildWhatsAppUrl(msg, whatsappNumber);
}
