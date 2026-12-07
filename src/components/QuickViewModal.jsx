import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { Heart, MessageCircle, ShoppingBag, X } from 'lucide-react';
import { formatPrice } from '../config/brand';
import { useStore } from '../context/StoreContext';
import { assetUrl } from '../utils/assetUrl';
import { buildSingleProductWhatsAppUrl } from '../utils/whatsapp';

export default function QuickViewModal() {
  const {
    quickViewProduct,
    setQuickViewProduct,
    addToCart,
    toggleWishlist,
    isInWishlist,
    storeSettings,
  } = useStore();
  const [selectedSize, setSelectedSize] = useState('M');
  const [selectedColor, setSelectedColor] = useState('');
  const [activeImgIdx, setActiveImgIdx] = useState(0);

  useEffect(() => {
    if (quickViewProduct) {
      setSelectedSize(quickViewProduct.sizes?.[0] || 'M');
      setSelectedColor(quickViewProduct.colors?.[0]?.name || '');
      setActiveImgIdx(0);
    }
  }, [quickViewProduct]);

  const available = quickViewProduct?.isAvailable !== false;

  return (
    <AnimatePresence>
      {quickViewProduct && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setQuickViewProduct(null)}
            className="fixed inset-0 bg-black/65 backdrop-blur-sm"
          />

          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: 16 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 16 }}
            transition={{ duration: 0.22 }}
            className="relative z-10 w-full max-w-3xl max-h-[90vh] overflow-y-auto rounded-2xl bg-[var(--bg-surface)] border border-[var(--border-subtle)] shadow-2xl grid grid-cols-1 md:grid-cols-2"
          >
            {/* Always-Visible Close Button */}
            <button
              type="button"
              onClick={() => setQuickViewProduct(null)}
              aria-label="Close quick view"
              className="fixed md:absolute top-5 right-5 md:top-3.5 md:right-3.5 z-30 w-9 h-9 rounded-full bg-[var(--bg-surface)]/95 border border-[var(--border-subtle)] shadow-md flex items-center justify-center hover:border-[#C6A46C]"
            >
              <X className="w-4 h-4" />
            </button>

            {/* Gallery Column */}
            <div className="flex flex-col bg-[var(--bg-secondary)]">
              <div className="h-72 sm:h-80 md:h-full md:min-h-[380px] overflow-hidden">
                <img
                  src={assetUrl(
                    quickViewProduct.images?.[activeImgIdx] || quickViewProduct.images?.[0]
                  )}
                  alt={quickViewProduct.name}
                  className="w-full h-full object-contain object-center"
                />
              </div>

              {quickViewProduct.images?.length > 1 && (
                <div className="p-2.5 bg-[var(--bg-surface)] border-t border-[var(--border-subtle)] flex items-center gap-2 overflow-x-auto no-scrollbar">
                  {quickViewProduct.images.map((img, idx) => (
                    <button
                      key={idx}
                      type="button"
                      onClick={() => setActiveImgIdx(idx)}
                      className={`w-12 h-14 rounded-lg overflow-hidden border-2 shrink-0 transition-all ${
                        activeImgIdx === idx
                          ? 'border-[#C6A46C]'
                          : 'border-transparent opacity-65 hover:opacity-100'
                      }`}
                    >
                      <img
                        src={assetUrl(img)}
                        alt={`${quickViewProduct.name} ${idx + 1}`}
                        className="w-full h-full object-cover"
                      />
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* Product Details Column */}
            <div className="p-5 sm:p-7 flex flex-col justify-between gap-5">
              <div>
                <p className="text-[11px] uppercase tracking-[0.2em] text-[#C6A46C] font-semibold">
                  {quickViewProduct.categoryName}
                </p>
                <h3 className="font-editorial text-2xl sm:text-3xl font-semibold mt-1">
                  {quickViewProduct.name}
                </h3>

                <div className="flex items-baseline gap-3 mt-2.5">
                  <span className="text-xl font-semibold">
                    {formatPrice(quickViewProduct.discountPrice)}
                  </span>
                  {quickViewProduct.originalPrice > quickViewProduct.discountPrice && (
                    <span className="text-sm text-[var(--text-muted)] line-through">
                      {formatPrice(quickViewProduct.originalPrice)}
                    </span>
                  )}
                </div>

                <p className="text-sm text-[var(--text-muted)] leading-relaxed mt-3 line-clamp-3">
                  {quickViewProduct.description}
                </p>

                <div className="mt-4">
                  <p className="text-xs uppercase tracking-[0.16em] mb-2">Select Size</p>
                  <div className="flex flex-wrap gap-2">
                    {quickViewProduct.sizes.map((size) => (
                      <button
                        key={size}
                        type="button"
                        onClick={() => setSelectedSize(size)}
                        className={`min-w-[42px] h-9 px-3 rounded-lg text-xs font-semibold uppercase border transition-all ${
                          selectedSize === size
                            ? 'bg-[#111111] text-[#F7F6F2] dark:bg-[#C6A46C] dark:text-[#111111] border-transparent'
                            : 'border-[var(--border-subtle)] hover:border-[#C6A46C]'
                        }`}
                      >
                        {size}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              <div className="space-y-2.5 pt-1">
                <div className="flex gap-2">
                  <button
                    type="button"
                    disabled={!available}
                    onClick={() => {
                      addToCart(quickViewProduct, { size: selectedSize, color: selectedColor });
                      setQuickViewProduct(null);
                    }}
                    className="flex-1 py-3 px-4 rounded-lg bg-[#111111] text-[#F7F6F2] dark:bg-[#C6A46C] dark:text-[#111111] text-xs uppercase tracking-[0.18em] font-semibold inline-flex items-center justify-center gap-2 disabled:opacity-40"
                  >
                    <ShoppingBag className="w-4 h-4" />
                    {available ? 'Add to Bag' : 'Out of Stock'}
                  </button>
                  <button
                    type="button"
                    onClick={() => toggleWishlist(quickViewProduct)}
                    className={`p-3 rounded-lg border ${
                      isInWishlist(quickViewProduct.id)
                        ? 'bg-[#C6A46C]/20 border-[#C6A46C] text-[#C6A46C]'
                        : 'border-[var(--border-subtle)]'
                    }`}
                    aria-label="Toggle wishlist"
                  >
                    <Heart
                      className={`w-4 h-4 ${
                        isInWishlist(quickViewProduct.id) ? 'fill-current' : ''
                      }`}
                    />
                  </button>
                </div>

                {available && (
                  <a
                    href={buildSingleProductWhatsAppUrl({
                      product: quickViewProduct,
                      selectedSize,
                      selectedColor,
                      quantity: 1,
                      whatsappNumber: storeSettings.whatsappNumber,
                    })}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="w-full py-3 px-4 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs uppercase tracking-[0.18em] font-semibold inline-flex items-center justify-center gap-2"
                  >
                    <MessageCircle className="w-4 h-4" />
                    Order on WhatsApp
                  </a>
                )}

                <Link
                  to={`/product/${quickViewProduct.id}`}
                  onClick={() => setQuickViewProduct(null)}
                  className="block w-full text-center py-2 text-xs uppercase tracking-[0.18em] text-[var(--text-muted)] hover:text-[#C6A46C]"
                >
                  View Full Product Details →
                </Link>
              </div>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
