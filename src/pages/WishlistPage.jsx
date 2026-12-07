import { Link } from "react-router-dom";
import { ArrowRight, Heart, ShoppingBag, Trash2 } from "lucide-react";
import { formatPrice } from "../config/brand";
import { useStore } from "../context/StoreContext";
import { assetUrl } from "../utils/assetUrl";

export default function WishlistPage() {
  const { wishlist, toggleWishlist, addToCart } = useStore();

  if (wishlist.length === 0) {
    return (
      <div className="max-w-3xl mx-auto px-4 sm:px-6 py-24 text-center space-y-6">
        <div className="w-16 h-16 mx-auto rounded-full bg-[#C6A46C]/15 text-[#C6A46C] flex items-center justify-center">
          <Heart className="w-7 h-7" />
        </div>
        <h1 className="font-editorial text-4xl sm:text-5xl font-semibold">
          Your Wishlist is Empty
        </h1>
        <p className="text-sm text-[var(--text-muted)] max-w-md mx-auto">
          Tap the heart icon on any piece to curate your personal wardrobe edit.
        </p>
        <Link
          to="/shop"
          className="inline-flex items-center gap-2 px-7 py-4 rounded-full bg-[#111111] text-[#F7F6F2] dark:bg-[#C6A46C] dark:text-[#111111] text-xs uppercase tracking-[0.22em] font-semibold"
        >
          Discover Menswear <ArrowRight className="w-4 h-4" />
        </Link>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16">
      <div className="pb-8 border-b border-[var(--border-subtle)] flex items-end justify-between">
        <div>
          <p className="text-xs uppercase tracking-[0.28em] text-[#C6A46C] font-semibold">
            Saved Curations
          </p>
          <h1 className="font-editorial text-4xl sm:text-5xl font-semibold mt-1">
            Your Wishlist ({wishlist.length})
          </h1>
        </div>
        <Link
          to="/shop"
          className="text-xs uppercase tracking-[0.2em] hover:text-[#C6A46C]"
        >
          Explore More →
        </Link>
      </div>

      <div className="mt-10 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        {wishlist.map((product) => (
          <div
            key={product.id}
            className="rounded-2xl overflow-hidden bg-[var(--bg-surface)] border border-[var(--border-subtle)] flex flex-col justify-between"
          >
            <div>
              <Link
                to={`/product/${product.id}`}
                className="block aspect-[3/4] bg-[var(--bg-secondary)] overflow-hidden"
              >
                <img
                  src={assetUrl(product.images?.[0])}
                  alt={product.name}
                  className="w-full h-full object-cover hover:scale-105 transition-transform duration-500"
                />
              </Link>
              <div className="p-4 space-y-1">
                <p className="text-[11px] uppercase tracking-[0.18em] text-[#C6A46C]">
                  {product.style}
                </p>
                <Link
                  to={`/product/${product.id}`}
                  className="font-medium text-sm hover:text-[#C6A46C] line-clamp-1"
                >
                  {product.name}
                </Link>
                <p className="text-sm font-semibold">
                  {formatPrice(product.price)}
                </p>
              </div>
            </div>

            <div className="p-4 pt-0 flex gap-2">
              <button
                type="button"
                onClick={() =>
                  addToCart(product, { size: product.sizes?.[1] || "M" })
                }
                className="flex-1 py-2.5 rounded-xl bg-[#111111] text-[#F7F6F2] dark:bg-[#C6A46C] dark:text-[#111111] text-[11px] uppercase tracking-[0.18em] font-semibold inline-flex items-center justify-center gap-1.5"
              >
                <ShoppingBag className="w-3.5 h-3.5" /> Move to Bag
              </button>
              <button
                type="button"
                onClick={() => toggleWishlist(product)}
                aria-label="Remove from wishlist"
                className="p-2.5 rounded-xl border border-[var(--border-subtle)] hover:text-red-500"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
