import { BRAND_CONFIG, formatPrice } from '../config/brand';
import { assetUrl } from './assetUrl';

/**
 * Resolves a product image (Cloudinary URL, backend /uploads URL, or relative public asset)
 * into a full absolute URL suitable for sharing in WhatsApp messages.
 */
export function resolveWhatsAppImageUrl(rawImage) {
  const src = typeof rawImage === 'object' && rawImage !== null ? rawImage.url : rawImage;
  if (!src || typeof src !== 'string') return '';
  const trimmed = src.trim();
  if (!trimmed) return '';
  if (trimmed.startsWith('http://') || trimmed.startsWith('https://')) {
    return trimmed;
  }
  try {
    const resolved = assetUrl(trimmed);
    return new URL(resolved, window.location.origin).href;
  } catch {
    return '';
  }
}

/**
 * Formats phone number without spaces or special characters for wa.me links.
 * Prepends Indian country code 91 if a 10-digit domestic number is supplied.
 */
export function formatWhatsAppDigits(rawPhone) {
  const digits = String(rawPhone || BRAND_CONFIG.whatsappNumber).replace(/\D/g, '');
  if (digits.length === 10) return `91${digits}`;
  return digits || '918483057180';
}

function waItalic(value) {
  const str = String(value ?? '').trim();
  return str ? `_${str}_` : '';
}

export function buildGeneralWhatsAppUrl({
  whatsappNumber,
  brandName = BRAND_CONFIG.brandName,
} = {}) {
  const digits = formatWhatsAppDigits(whatsappNumber);
  const lines = [
    `Hello ${brandName}!`,
    '',
    'I visited your website and would like to know more about your menswear collection and place an order.',
    'Please share availability and details.',
    '',
    'Thank you!',
  ];
  return `https://wa.me/${digits}?text=${encodeURIComponent(lines.join('\n'))}`;
}

export function buildSingleProductWhatsAppUrl({
  product,
  selectedSize,
  selectedColor,
  selectedImage,
  quantity = 1,
  whatsappNumber,
}) {
  const digits = formatWhatsAppDigits(whatsappNumber);
  const unitOriginal = Number(product.originalPrice || product.price);
  const unitFinal = Number(product.discountPrice ?? product.price);
  const discountPct =
    unitOriginal > unitFinal
      ? Math.round(((unitOriginal - unitFinal) / unitOriginal) * 100)
      : Number(product.discountPercentage || 0);
  const totalAmount = unitFinal * quantity;
  const productUrl = `${window.location.origin}${import.meta.env.BASE_URL}product/${product.id}`;
  const productImageUrl = resolveWhatsAppImageUrl(selectedImage || product.images?.[0]);

  const lines = [
    'Hello! I want to order the following product.',
    '',
    `*Product Name:* ${waItalic(product.name)}`,
    `*Category:* ${waItalic(product.categoryName || product.style || 'Menswear')}`,
    `*Selected Size:* ${waItalic(selectedSize)}`,
  ];

  if (selectedColor) {
    lines.push(`*Color:* ${waItalic(selectedColor)}`);
  }

  lines.push(
    `*Quantity:* ${waItalic(quantity)}`,
    '',
    `*Original Price:* ${waItalic(formatPrice(unitOriginal))}`,
    `*Discount:* ${waItalic(`${discountPct}%`)}`,
    `*Final Price:* ${waItalic(formatPrice(unitFinal))}`,
    `*Total Amount:* ${waItalic(formatPrice(totalAmount))}`,
    '',
    `*Product Link:* ${productUrl}`
  );

  if (productImageUrl) {
    lines.push(`*Product Image:* ${productImageUrl}`);
  }

  lines.push(
    '',
    'Please confirm availability and delivery details.',
    '',
    'Thank you!'
  );

  return `https://wa.me/${digits}?text=${encodeURIComponent(lines.join('\n'))}`;
}

export function buildCartWhatsAppUrl({ cart, grandTotal, whatsappNumber }) {
  const digits = formatWhatsAppDigits(whatsappNumber);
  const lines = ['Hello! I want to place an order for the following products:', ''];

  cart.forEach((item, index) => {
    const unitPrice = Number(item.price);
    const lineTotal = unitPrice * item.quantity;
    const itemImageUrl = resolveWhatsAppImageUrl(item.image || item.images?.[0]);
    lines.push(`${index + 1}. *${item.name}*`);
    lines.push(`   *Size:* ${waItalic(item.size)}`);
    if (item.color) {
      lines.push(`   *Color:* ${waItalic(item.color)}`);
    }
    lines.push(`   *Quantity:* ${waItalic(item.quantity)}`);
    lines.push(`   *Price:* ${waItalic(`${formatPrice(unitPrice)} each`)}`);
    if (item.quantity > 1) {
      lines.push(`   *Total:* ${waItalic(formatPrice(lineTotal))}`);
    }
    if (itemImageUrl) {
      lines.push(`   *Image:* ${itemImageUrl}`);
    }
    lines.push('');
  });

  lines.push(`*Grand Total:* ${waItalic(formatPrice(grandTotal))}`);
  lines.push('');
  lines.push('Please confirm my order and delivery details.');
  lines.push('');
  lines.push('Thank you!');

  return `https://wa.me/${digits}?text=${encodeURIComponent(lines.join('\n'))}`;
}
