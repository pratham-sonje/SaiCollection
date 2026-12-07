import { Link } from 'react-router-dom';
import { ArrowRight, MessageCircle, Minus, Plus, ShoppingBag, Trash2 } from 'lucide-react';
import { formatPrice } from '../config/brand';
import { useStore } from '../context/StoreContext';
import { assetUrl } from '../utils/assetUrl';
import { buildCartWhatsAppUrl } from '../utils/whatsapp';

export default function CartPage() {
  const {
    cart,
    subtotal,
    updateQuantity,
    updateCartItemSize,
    removeFromCart,
    storeSettings,
    showToast,
  } = useStore();

  const handleOrderAllWhatsApp = () => {
    if (cart.length === 0) return;
    const url = buildCartWhatsAppUrl({
      cart,
      grandTotal: subtotal,
      whatsappNumber: storeSettings.whatsappNumber,
    });
    window.open(url, '_blank', 'noopener,noreferrer');
    showToast('Opening WhatsApp with your complete bag details.');
  };

  if (cart.length === 0) {
    return (
      <div className="max-w-3xl mx-auto px-4 sm:px-6 py-24 text-center space-y-6">
        <div className="w-16 h-16 mx-auto rounded-full bg-[#C6A46C]/15 text-[#C6A46C] flex items-center justify-center">
          <ShoppingBag className="w-7 h-7" />
        </div>
        <h1 className="font-editorial text-4xl sm:text-5xl font-semibold">
          Your Shopping Bag is Empty
        </h1>
        <p className="text-sm text-[var(--text-muted)] max-w-md mx-auto">
          Add shirts, trousers, blazers, or ethnic sets to your bag and order directly via
          WhatsApp in one tap.
        </p>
        <Link
          to="/shop"
          className="inline-flex items-center gap-2 px-7 py-3.5 rounded-lg bg-[#111111] text-[#F7F6F2] dark:bg-[#C6A46C] dark:text-[#111111] text-xs uppercase tracking-[0.2em] font-semibold"
        >
          Explore Collection <ArrowRight className="w-4 h-4" />
        </Link>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-14">
      <div className="pb-6 border-b border-[var(--border-subtle)] flex items-end justify-between">
        <div>
          <p className="text-xs uppercase tracking-[0.22em] text-[#C6A46C] font-semibold">
            WhatsApp Bag Ordering
          </p>
          <h1 className="font-editorial text-4xl sm:text-5xl font-semibold mt-1">
            Shopping Bag ({cart.reduce((s, i) => s + i.quantity, 0)})
          </h1>
        </div>
        <Link to="/shop" className="text-xs uppercase tracking-[0.18em] hover:text-[#C6A46C]">
          Continue Shopping →
        </Link>
      </div>

      <div className="mt-8 grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Cart Items */}
        <div className="lg:col-span-8 space-y-4">
          {cart.map((item) => (
            <div
              key={item.key}
              className="p-4 sm:p-5 rounded-2xl bg-[var(--bg-surface)] border border-[var(--border-subtle)] flex gap-4 sm:gap-5 items-center"
            >
              <Link
                to={`/product/${item.id}`}
                className="w-24 sm:w-28 aspect-[3/4] rounded-xl overflow-hidden bg-[var(--bg-secondary)] shrink-0"
              >
                <img
                  src={assetUrl(item.image)}
                  alt={item.name}
                  className="w-full h-full object-cover object-top"
                />
              </Link>

              <div className="flex-1 min-w-0 space-y-2.5">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <Link
                      to={`/product/${item.id}`}
                      className="text-sm sm:text-base font-medium hover:text-[#C6A46C] transition-colors"
                    >
                      {item.name}
                    </Link>
                    <p className="text-xs text-[var(--text-muted)] mt-0.5">
                      {formatPrice(item.price)} each
                      {item.color ? ` • ${item.color}` : ''}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => removeFromCart(item.key)}
                    aria-label="Remove item"
                    className="p-2 text-[var(--text-muted)] hover:text-red-500 transition-colors"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>

                {/* Size Switcher + Quantity + Line Total */}
                <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
                  <div className="flex items-center gap-2">
                    <select
                      value={item.size}
                      onChange={(e) => updateCartItemSize(item.key, e.target.value)}
                      aria-label={`Change size for ${item.name}`}
                      className="px-2.5 py-1.5 rounded-lg bg-[var(--bg-primary)] border border-[var(--border-subtle)] text-xs font-semibold outline-none focus:border-[#C6A46C]"
                    >
                      {(item.sizes || ['S', 'M', 'L', 'XL', 'XXL']).map((sz) => (
                        <option key={sz} value={sz}>
                          Size: {sz}
                        </option>
                      ))}
                    </select>

                    <div className="inline-flex items-center rounded-lg border border-[var(--border-subtle)]">
                      <button
                        type="button"
                        onClick={() => updateQuantity(item.key, item.quantity - 1)}
                        className="p-1.5 sm:p-2 hover:text-[#C6A46C]"
                        aria-label="Decrease quantity"
                      >
                        <Minus className="w-3.5 h-3.5" />
                      </button>
                      <span className="w-7 text-center text-xs font-semibold">
                        {item.quantity}
                      </span>
                      <button
                        type="button"
                        onClick={() => updateQuantity(item.key, item.quantity + 1)}
                        className="p-1.5 sm:p-2 hover:text-[#C6A46C]"
                        aria-label="Increase quantity"
                      >
                        <Plus className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>

                  <p className="text-base font-semibold">
                    {formatPrice(item.price * item.quantity)}
                  </p>
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Summary Card */}
        <div className="lg:col-span-4">
          <div className="sticky top-24 p-6 rounded-2xl bg-[var(--bg-surface)] border border-[var(--border-subtle)] space-y-5">
            <h2 className="font-editorial text-2xl font-semibold">Bag Summary</h2>

            <div className="space-y-2.5 text-sm pt-2 border-t border-[var(--border-subtle)]">
              <div className="flex justify-between text-[var(--text-muted)]">
                <span>Items ({cart.reduce((s, i) => s + i.quantity, 0)})</span>
                <span>{formatPrice(subtotal)}</span>
              </div>
              <div className="flex justify-between text-lg font-semibold pt-3 border-t border-[var(--border-subtle)]">
                <span>Grand Total</span>
                <span>{formatPrice(subtotal)}</span>
              </div>
            </div>

            <button
              type="button"
              onClick={handleOrderAllWhatsApp}
              className="w-full py-4 px-5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs uppercase tracking-[0.18em] font-bold inline-flex items-center justify-center gap-2 transition-colors shadow-sm"
            >
              <MessageCircle className="w-4 h-4" />
              ORDER ALL ON WHATSAPP
            </button>

            <p className="text-[11px] text-center text-[var(--text-muted)] leading-relaxed">
              No complicated checkout needed. WhatsApp opens with all selected items so the shop
              owner can confirm availability and delivery directly with you.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
