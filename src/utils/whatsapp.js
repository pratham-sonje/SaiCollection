import { BRAND_CONFIG, formatPrice } from '../config/brand';

/**
 * Formats phone number without spaces or special characters for wa.me links.
 * Prepends Indian country code 91 if a 10-digit domestic number is supplied.
 */
export function formatWhatsAppDigits(rawPhone) {
  const digits = String(rawPhone || BRAND_CONFIG.whatsappNumber).replace(/\D/g, '');
  if (digits.length === 10) return `91${digits}`;
  return digits || '918483057180';
}

export function buildSingleProductWhatsAppUrl({
  product,
  selectedSize,
  selectedColor,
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

  const lines = [
    'Hello! I want to order the following product.',
    '',
    `Product Name: ${product.name}`,
    `Product ID: ${product.productCode || product.id}`,
    `Category: ${product.categoryName || product.style || 'Menswear'}`,
    `Selected Size: ${selectedSize}`,
  ];

  if (selectedColor) {
    lines.push(`Color: ${selectedColor}`);
  }

  lines.push(
    `Quantity: ${quantity}`,
    '',
    `Original Price: ${formatPrice(unitOriginal)}`,
    `Discount: ${discountPct}%`,
    `Final Price: ${formatPrice(unitFinal)}`,
    `Total Amount: ${formatPrice(totalAmount)}`,
    '',
    `Product Link: ${productUrl}`,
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
    lines.push(`${index + 1}. ${item.name}`);
    lines.push(`   Size: ${item.size}`);
    if (item.color) {
      lines.push(`   Color: ${item.color}`);
    }
    lines.push(`   Quantity: ${item.quantity}`);
    lines.push(`   Price: ${formatPrice(unitPrice)} each`);
    if (item.quantity > 1) {
      lines.push(`   Total: ${formatPrice(lineTotal)}`);
    }
    lines.push('');
  });

  lines.push(`Grand Total: ${formatPrice(grandTotal)}`);
  lines.push('');
  lines.push('Please confirm my order and delivery details.');
  lines.push('');
  lines.push('Thank you!');

  return `https://wa.me/${digits}?text=${encodeURIComponent(lines.join('\n'))}`;
}
