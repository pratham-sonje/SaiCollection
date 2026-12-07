import { Link } from 'react-router-dom';
import { Eye, Heart, MessageCircle, ShoppingBag } from 'lucide-react';
import { formatPrice } from '../config/brand';
import { useStore } from '../context/StoreContext';
import { assetUrl } from '../utils/assetUrl';
import { buildSingleProductWhatsAppUrl } from '../utils/whatsapp';

export default function ProductCard({ product }) {
  const {
    addToCart,
    toggleWishlist,
    isInWishlist,
    setQuickViewProduct,
    storeSettings,
  } = useStore();
  const wishlisted = isInWishlist(product.id);
  const primaryImage = assetUrl(product.images?.[0]);
  const discountPct = product.discountPercentage || 0;
  const available = product.isAvailable !== false;

  const whatsappUrl = buildSingleProductWhatsAppUrl({
    product,
    selectedSize: product.sizes?.[0] || 'M',
    selectedColor: product.colors?.[0]?.name || '',
    quantity: 1,
    whatsappNumber: storeSettings.whatsappNumber,
  });

  return (
    <article className="group rounded-2xl bg-[var(--bg-surface)] border border-[var(--border-subtle)] overflow-hidden flex flex-col justify-between transition-all duration-300 hover:border-[#C6A46C]/65 hover:shadow-md">
      {/* Image Frame — object-contain prevents cropping or zooming uploaded photos */}
      <div className="relative aspect-[3/4] overflow-hidden bg-[var(--bg-secondary)]">
        <Link to={`/product/${product.id}`} className="block w-full h-full">
          <img
            src={primaryImage}
            alt={product.name}
            loading="lazy"
            className={`w-full h-full object-contain object-center ${
              !available ? 'opacity-65 grayscale-[30%]' : ''
            }`}
          />
        </Link>

        {/* Status / Discount Tag */}
        {!available ? (
          <span className="absolute top-2.5 left-2.5 px-2.5 py-1 rounded-md text-[10px] font-semibold uppercase tracking-wider bg-red-600 text-white">
            Out of Stock
          </span>
        ) : (
          (discountPct > 0 || product.isNewArrival) && (
            <span
              className={`absolute top-2.5 left-2.5 px-2.5 py-1 rounded-md text-[10px] font-semibold uppercase tracking-wider ${
                discountPct > 0
                  ? 'bg-[#C6A46C] text-[#111111]'
                  : 'bg-[#111111] text-[#F7F6F2] dark:bg-[#F7F6F2] dark:text-[#111111]'
              }`}
            >
              {discountPct > 0 ? `${discountPct}% Off` : 'New'}
            </span>
          )
        )}

        {/* Wishlist Heart */}
        <button
          type="button"
          onClick={() => toggleWishlist(product)}
          aria-label={wishlisted ? 'Remove from wishlist' : 'Save to wishlist'}
          className={`absolute top-2.5 right-2.5 w-8 h-8 rounded-full flex items-center justify-center backdrop-blur-sm transition-colors ${
            wishlisted
              ? 'bg-[#C6A46C] text-[#111111]'
              : 'bg-white/85 dark:bg-black/60 text-[#111111] dark:text-white hover:bg-[#C6A46C] hover:text-[#111111]'
          }`}
        >
          <Heart className={`w-3.5 h-3.5 ${wishlisted ? 'fill-current' : ''}`} />
        </button>
      </div>

      {/* Structured Card Body */}
      <div className="p-3 sm:p-4 flex-1 flex flex-col justify-between gap-3">
        <div className="space-y-1.5">
          <div className="flex items-center justify-between gap-2">
            <span className="text-[10px] uppercase tracking-[0.14em] text-[var(--text-muted)] truncate">
              {product.categoryName || product.style}
            </span>
            <span
              className={`text-[10px] font-medium shrink-0 ${
                available ? 'text-emerald-600 dark:text-emerald-400' : 'text-red-500'
              }`}
            >
              {available ? 'In Stock' : 'Sold Out'}
            </span>
          </div>

          <Link
            to={`/product/${product.id}`}
            className="block text-[13px] sm:text-sm font-medium leading-snug hover:text-[#C6A46C] transition-colors line-clamp-2 min-h-[2.4em]"
          >
            {product.name}
          </Link>

          <div className="flex items-baseline gap-2">
            <span className="text-sm sm:text-[15px] font-semibold">
              {formatPrice(product.discountPrice)}
            </span>
            {product.originalPrice > product.discountPrice && (
              <span className="text-xs text-[var(--text-muted)] line-through">
                {formatPrice(product.originalPrice)}
              </span>
            )}
          </div>

          {product.sizes?.length > 0 && (
            <p className="text-[11px] text-[var(--text-muted)] truncate">
              Sizes: {product.sizes.join(', ')}
            </p>
          )}
        </div>

        {/* Dedicated Card Actions */}
        <div className="space-y-1.5 pt-1">
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              disabled={!available}
              onClick={() => addToCart(product, { size: product.sizes?.[0] || 'M' })}
              className="flex-1 py-2 px-2.5 rounded-lg bg-[#111111] text-[#F7F6F2] dark:bg-[#C6A46C] dark:text-[#111111] text-[11px] uppercase tracking-[0.12em] font-semibold inline-flex items-center justify-center gap-1.5 hover:opacity-90 transition-opacity disabled:opacity-40 disabled:cursor-not-allowed"
            >
              <ShoppingBag className="w-3.5 h-3.5 shrink-0" />
              <span>{available ? 'Add to Bag' : 'Out of Stock'}</span>
            </button>

            <button
              type="button"
              onClick={() => setQuickViewProduct(product)}
              aria-label={`Quick view ${product.name}`}
              title="View Product"
              className="p-2 rounded-lg border border-[var(--border-subtle)] hover:border-[#C6A46C] hover:text-[#C6A46C] transition-colors shrink-0"
            >
              <Eye className="w-4 h-4" />
            </button>
          </div>

          {available && (
            <a
              href={whatsappUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="w-full py-1.5 px-2.5 rounded-lg border border-emerald-600/35 text-emerald-700 dark:text-emerald-400 hover:bg-emerald-600 hover:text-white text-[11px] font-semibold inline-flex items-center justify-center gap-1.5 transition-colors"
            >
              <MessageCircle className="w-3.5 h-3.5" />
              <span>Order on WhatsApp</span>
            </a>
          )}
        </div>
      </div>
    </article>
  );
}
