import { useEffect, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowRight, Search, X } from 'lucide-react';
import { formatPrice } from '../config/brand';
import { useStore } from '../context/StoreContext';
import { assetUrl } from '../utils/assetUrl';

export default function SearchOverlay() {
  const { products, isSearchOpen, setIsSearchOpen } = useStore();
  const [query, setQuery] = useState('');
  const inputRef = useRef(null);

  useEffect(() => {
    if (isSearchOpen) {
      setTimeout(() => inputRef.current?.focus(), 100);
    } else {
      setQuery('');
    }
  }, [isSearchOpen]);

  const results = useMemo(() => {
    const q = query.trim().toLowerCase();
    const active = products.filter((p) => p.isActive !== false);
    if (!q) return active.slice(0, 4);
    return active.filter(
      (p) =>
        p.name.toLowerCase().includes(q) ||
        (p.categoryName || '').toLowerCase().includes(q) ||
        p.description.toLowerCase().includes(q)
    );
  }, [query, products]);

  return (
    <AnimatePresence>
      {isSearchOpen && (
        <div className="fixed inset-0 z-50 flex flex-col">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setIsSearchOpen(false)}
            className="fixed inset-0 bg-black/65 backdrop-blur-sm"
          />

          <motion.div
            initial={{ y: -32, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: -32, opacity: 0 }}
            transition={{ duration: 0.25 }}
            className="relative z-10 w-full bg-[var(--bg-primary)] border-b border-[var(--border-subtle)] shadow-2xl"
          >
            <div className="max-w-5xl mx-auto px-4 sm:px-6 py-6 sm:py-8">
              <div className="flex items-center gap-3 pb-4 border-b border-[var(--border-subtle)]">
                <Search className="w-5 h-5 text-[#C6A46C]" />
                <input
                  ref={inputRef}
                  type="text"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Search shirts, trousers, blazers, bandhgala, jackets..."
                  className="flex-1 bg-transparent text-base sm:text-xl outline-none placeholder:text-[var(--text-muted)]"
                />
                <button
                  type="button"
                  onClick={() => setIsSearchOpen(false)}
                  className="p-2 rounded-full hover:bg-black/5 dark:hover:bg-white/10"
                  aria-label="Close search"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <div className="mt-6">
                <div className="flex items-center justify-between mb-4">
                  <p className="text-xs uppercase tracking-[0.2em] text-[var(--text-muted)]">
                    {query.trim() ? `Results (${results.length})` : 'Featured Products'}
                  </p>
                  <Link
                    to={`/shop${query ? `?q=${encodeURIComponent(query)}` : ''}`}
                    onClick={() => setIsSearchOpen(false)}
                    className="text-xs uppercase tracking-[0.18em] text-[#C6A46C] inline-flex items-center gap-1 hover:underline"
                  >
                    Browse Full Store <ArrowRight className="w-3.5 h-3.5" />
                  </Link>
                </div>

                {results.length === 0 ? (
                  <p className="py-8 text-center text-sm text-[var(--text-muted)]">
                    No products matched "{query}".
                  </p>
                ) : (
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                    {results.slice(0, 4).map((item) => (
                      <Link
                        key={item.id}
                        to={`/product/${item.id}`}
                        onClick={() => setIsSearchOpen(false)}
                        className="group block"
                      >
                        <div className="aspect-[3/4] rounded-lg overflow-hidden bg-[var(--bg-secondary)]">
                          <img
                            src={assetUrl(item.images?.[0])}
                            alt={item.name}
                            className="w-full h-full object-cover object-top group-hover:scale-105 transition-transform duration-500"
                          />
                        </div>
                        <p className="mt-2 text-xs font-medium line-clamp-1 group-hover:text-[#C6A46C]">
                          {item.name}
                        </p>
                        <p className="text-xs text-[var(--text-muted)]">
                          {formatPrice(item.discountPrice)}
                        </p>
                      </Link>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
