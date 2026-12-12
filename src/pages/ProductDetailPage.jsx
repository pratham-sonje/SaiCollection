import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { AnimatePresence, motion } from "framer-motion";
import {
  ArrowLeft,
  Check,
  Heart,
  MessageCircle,
  Minus,
  Plus,
  Ruler,
  ShieldCheck,
  ShoppingBag,
  Truck,
  X,
} from "lucide-react";
import { formatPrice } from "../config/brand";
import { useStore } from "../context/StoreContext";
import { apiRequest } from "../services/api";
import { assetUrl } from "../utils/assetUrl";
import { normalizeProduct } from "../utils/normalizeProduct";
import { buildSingleProductWhatsAppUrl } from "../utils/whatsapp";
import ProductCard from "../components/ProductCard";

const SIZE_CHART = [
  { size: "S", chest: '38"', shoulder: '17"', length: '28"', waist: '28–30"' },
  { size: "M", chest: '40"', shoulder: '17.8"', length: '28.8"', waist: '32"' },
  { size: "L", chest: '42"', shoulder: '18.5"', length: '29.5"', waist: '34"' },
  {
    size: "XL",
    chest: '44"',
    shoulder: '19.3"',
    length: '30.2"',
    waist: '36"',
  },
  { size: "XXL", chest: '46"', shoulder: '20"', length: '31"', waist: '38"' },
  {
    size: "3XL",
    chest: '48"',
    shoulder: '20.8"',
    length: '31.5"',
    waist: '40–42"',
  },
  { size: "4XL", chest: '50"', shoulder: '21.5"', length: '32"', waist: '44"' },
  {
    size: "5XL",
    chest: '52"',
    shoulder: '22.2"',
    length: '32.5"',
    waist: '46–48"',
  },
  { size: "6XL", chest: '54"', shoulder: '23"', length: '33"', waist: '50"' },
];

export default function ProductDetailPage() {
  const { id } = useParams();
  const {
    products,
    storeSettings,
    addToCart,
    toggleWishlist,
    isInWishlist,
    showToast,
  } = useStore();

  const localMatch =
    products.find(
      (p) => p.id === id || p.slug === id || p.productCode === id,
    ) || products[0];

  const [product, setProduct] = useState(localMatch);
  const [activeImgIdx, setActiveImgIdx] = useState(0);
  const [zoomPos, setZoomPos] = useState({ x: 50, y: 50, active: false });
  const [selectedSize, setSelectedSize] = useState("");
  const [selectedColor, setSelectedColor] = useState("");
  const [quantity, setQuantity] = useState(1);
  const [sizeGuideOpen, setSizeGuideOpen] = useState(false);

  useEffect(() => {
    let cancelled = false;
    setProduct(localMatch);
    setActiveImgIdx(0);
    setSelectedSize(localMatch?.sizes?.[0] || "");
    setSelectedColor(localMatch?.colors?.[0]?.name || "");
    setQuantity(1);

    if (import.meta.env.PROD && !import.meta.env.VITE_API_URL) {
      return () => {
        cancelled = true;
      };
    }

    apiRequest(`/products/${id}`)
      .then((res) => {
        if (!cancelled && res.product) {
          const norm = normalizeProduct(res.product);
          setProduct(norm);
          setSelectedSize(norm.sizes?.[0] || "");
          setSelectedColor(norm.colors?.[0]?.name || "");
        }
      })
      .catch(() => {
        // Fallback to store catalog match
      });

    return () => {
      cancelled = true;
    };
  }, [id, localMatch]);

  if (!product) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-24 text-center space-y-4">
        <h1 className="font-editorial text-4xl font-semibold">
          Product Not Found
        </h1>
        <Link
          to="/shop"
          className="inline-block px-6 py-3 rounded-lg bg-[#111111] text-[#F7F6F2] text-xs uppercase tracking-widest"
        >
          Back to Shop
        </Link>
      </div>
    );
  }

  const available = product.isAvailable !== false;
  const wishlisted = isInWishlist(product.id);
  const discountPct = product.discountPercentage || 0;
  const totalAmount = product.discountPrice * quantity;

  const relatedProducts = products
    .filter((p) => p.id !== product.id && p.category === product.category)
    .slice(0, 4);

  const handleMouseMove = (e) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width) * 100;
    const y = ((e.clientY - rect.top) / rect.height) * 100;
    setZoomPos({ x, y, active: true });
  };

  const handleWhatsAppOrder = () => {
    if (!available) {
      showToast("This product is currently out of stock.", "info");
      return;
    }
    if (!selectedSize) {
      showToast("Please select a size before ordering.", "info");
      return;
    }
    if (!quantity || quantity < 1) {
      showToast("Please select a valid quantity.", "info");
      return;
    }

    const url = buildSingleProductWhatsAppUrl({
      product,
      selectedSize,
      selectedColor,
      selectedImage: product.images?.[activeImgIdx] || product.images?.[0],
      quantity,
      whatsappNumber: storeSettings.whatsappNumber,
    });

    window.open(url, "_blank", "noopener,noreferrer");
    showToast("Opening WhatsApp — our team will confirm availability shortly.");
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12">
      <Link
        to="/shop"
        className="inline-flex items-center gap-2 text-xs uppercase tracking-[0.18em] text-[var(--text-muted)] hover:text-[#C6A46C] mb-6"
      >
        <ArrowLeft className="w-4 h-4" /> Back to Collection
      </Link>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12">
        {/* Product Gallery */}
        <div className="lg:col-span-7 flex flex-col-reverse sm:flex-row gap-4">
          <div className="flex sm:flex-col gap-3 overflow-x-auto no-scrollbar">
            {product.images.map((img, idx) => (
              <button
                key={idx}
                type="button"
                onClick={() => setActiveImgIdx(idx)}
                className={`w-20 h-24 rounded-xl overflow-hidden border-2 shrink-0 transition-all ${
                  activeImgIdx === idx
                    ? "border-[#C6A46C]"
                    : "border-transparent opacity-65 hover:opacity-100"
                }`}
              >
                <img
                  src={assetUrl(img)}
                  alt={`${product.name} view ${idx + 1}`}
                  className="w-full h-full object-cover"
                />
              </button>
            ))}
          </div>

          <div
            onMouseMove={handleMouseMove}
            onMouseLeave={() => setZoomPos((z) => ({ ...z, active: false }))}
            className="relative flex-1 aspect-[3/4] rounded-2xl overflow-hidden bg-[var(--bg-secondary)] border border-[var(--border-subtle)] cursor-zoom-in"
          >
            <img
              src={assetUrl(product.images[activeImgIdx] || product.images[0])}
              alt={product.name}
              style={
                zoomPos.active
                  ? {
                      transform: "scale(1.6)",
                      transformOrigin: `${zoomPos.x}% ${zoomPos.y}%`,
                    }
                  : { transform: "scale(1)" }
              }
              className="w-full h-full object-contain transition-transform duration-200 ease-out"
            />
            {!available ? (
              <span className="absolute top-4 left-4 px-3 py-1 rounded-md bg-red-600 text-white text-xs uppercase tracking-wider font-bold">
                Out of Stock
              </span>
            ) : (
              discountPct > 0 && (
                <span className="absolute top-4 left-4 px-3 py-1 rounded-md bg-[#C6A46C] text-[#111111] text-xs uppercase tracking-wider font-bold">
                  {discountPct}% Off
                </span>
              )
            )}
          </div>
        </div>

        {/* Product Details & WhatsApp Ordering */}
        <div className="lg:col-span-5 space-y-6">
          <div>
            <div className="flex items-center justify-between gap-4">
              <p className="text-xs uppercase tracking-[0.2em] text-[#C6A46C] font-semibold">
                {product.categoryName} • ID: {product.productCode}
              </p>
              <span
                className={`px-2.5 py-0.5 rounded-full text-[11px] font-semibold ${
                  available
                    ? "bg-emerald-500/15 text-emerald-700 dark:text-emerald-400"
                    : "bg-red-500/15 text-red-600"
                }`}
              >
                {available ? "In Stock" : "OUT OF STOCK"}
              </span>
            </div>

            <h1 className="font-editorial text-3xl sm:text-4xl font-semibold mt-2 leading-tight">
              {product.name}
            </h1>

            <div className="flex items-baseline gap-3 mt-3">
              <span className="text-2xl sm:text-3xl font-semibold">
                {formatPrice(product.discountPrice)}
              </span>
              {product.originalPrice > product.discountPrice && (
                <>
                  <span className="text-base text-[var(--text-muted)] line-through">
                    {formatPrice(product.originalPrice)}
                  </span>
                  <span className="text-xs font-semibold text-emerald-600 dark:text-emerald-400">
                    Save {discountPct}%
                  </span>
                </>
              )}
            </div>
          </div>

          <p className="text-sm text-[var(--text-muted)] leading-relaxed">
            {product.description}
          </p>

          {product.colors?.length > 0 && (
            <div>
              <p className="text-xs uppercase tracking-[0.18em] mb-2">
                Color: <span className="font-semibold">{selectedColor}</span>
              </p>
              <div className="flex items-center gap-2.5">
                {product.colors.map((c) => (
                  <button
                    key={c.name}
                    type="button"
                    onClick={() => setSelectedColor(c.name)}
                    className={`w-8 h-8 rounded-full border-2 flex items-center justify-center transition-transform ${
                      selectedColor === c.name
                        ? "border-[#C6A46C] scale-110"
                        : "border-transparent ring-1 ring-black/20 dark:ring-white/25"
                    }`}
                    style={{ backgroundColor: c.hex }}
                    title={c.name}
                  >
                    {selectedColor === c.name && (
                      <Check className="w-3.5 h-3.5 text-[#C6A46C]" />
                    )}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Size Selection */}
          <div>
            <div className="flex items-center justify-between mb-2">
              <p className="text-xs uppercase tracking-[0.18em]">
                Select Size:{" "}
                <span className="font-semibold">
                  {selectedSize || "Required"}
                </span>
              </p>
              <button
                type="button"
                onClick={() => setSizeGuideOpen(true)}
                className="inline-flex items-center gap-1.5 text-xs text-[#C6A46C] hover:underline"
              >
                <Ruler className="w-3.5 h-3.5" /> Size Guide
              </button>
            </div>
            <div className="flex flex-wrap gap-2">
              {product.sizes.map((sz) => (
                <button
                  key={sz}
                  type="button"
                  disabled={!available}
                  onClick={() => setSelectedSize(sz)}
                  className={`min-w-[48px] h-10 px-3.5 rounded-lg text-xs font-semibold uppercase tracking-wider border transition-all disabled:opacity-40 ${
                    selectedSize === sz
                      ? "bg-[#111111] text-[#F7F6F2] dark:bg-[#C6A46C] dark:text-[#111111] border-transparent"
                      : "border-[var(--border-subtle)] hover:border-[#C6A46C]"
                  }`}
                >
                  {sz}
                </button>
              ))}
            </div>
          </div>

          {/* Quantity + Order Actions */}
          <div className="space-y-3 pt-2">
            <div className="flex items-center justify-between text-xs text-[var(--text-muted)]">
              <span>Quantity</span>
              <span>
                Total:{" "}
                <strong className="text-[var(--text-primary)]">
                  {formatPrice(totalAmount)}
                </strong>
              </span>
            </div>

            <div className="flex items-center gap-3">
              <div className="inline-flex items-center rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)]">
                <button
                  type="button"
                  disabled={!available}
                  onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                  className="p-3 hover:text-[#C6A46C] disabled:opacity-40"
                  aria-label="Decrease quantity"
                >
                  <Minus className="w-4 h-4" />
                </button>
                <span className="w-10 text-center text-sm font-semibold">
                  {quantity}
                </span>
                <button
                  type="button"
                  disabled={!available}
                  onClick={() => setQuantity((q) => q + 1)}
                  className="p-3 hover:text-[#C6A46C] disabled:opacity-40"
                  aria-label="Increase quantity"
                >
                  <Plus className="w-4 h-4" />
                </button>
              </div>

              <button
                type="button"
                disabled={!available}
                onClick={() =>
                  addToCart(product, {
                    size: selectedSize || product.sizes?.[0] || "M",
                    color: selectedColor,
                    quantity,
                  })
                }
                className="flex-1 py-3.5 px-5 rounded-lg bg-[#111111] text-[#F7F6F2] dark:bg-[#C6A46C] dark:text-[#111111] text-xs uppercase tracking-[0.18em] font-semibold inline-flex items-center justify-center gap-2 hover:opacity-90 transition-opacity disabled:opacity-40 disabled:cursor-not-allowed"
              >
                <ShoppingBag className="w-4 h-4" />
                {available ? "Add to Bag" : "Out of Stock"}
              </button>

              <button
                type="button"
                onClick={() => toggleWishlist(product)}
                aria-label="Toggle wishlist"
                className={`p-3.5 rounded-lg border transition-colors ${
                  wishlisted
                    ? "border-[#C6A46C] bg-[#C6A46C]/15 text-[#C6A46C]"
                    : "border-[var(--border-subtle)] hover:border-[#C6A46C]"
                }`}
              >
                <Heart
                  className={`w-4 h-4 ${wishlisted ? "fill-current" : ""}`}
                />
              </button>
            </div>

            {/* Primary WhatsApp Order Button */}
            <button
              type="button"
              disabled={!available}
              onClick={handleWhatsAppOrder}
              className="w-full py-4 px-6 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs uppercase tracking-[0.2em] font-bold inline-flex items-center justify-center gap-2.5 shadow-sm transition-colors disabled:bg-gray-400 disabled:cursor-not-allowed"
            >
              <MessageCircle className="w-4 h-4" />
              {available ? "ORDER ON WHATSAPP" : "OUT OF STOCK — UNAVAILABLE"}
            </button>

            <p className="text-[11px] text-center text-[var(--text-muted)]">
              Clicking Order on WhatsApp sends your selected item details to our
              store owner for confirmation and delivery coordination.
            </p>
          </div>

          {/* Specifications */}
          <div className="pt-4 border-t border-[var(--border-subtle)] space-y-3 text-xs">
            <div className="p-4 rounded-xl bg-[var(--bg-secondary)]/65 space-y-1.5">
              <p className="uppercase tracking-[0.18em] font-semibold text-[#C6A46C]">
                Product Specifications
              </p>
              <p>
                <strong>Fabric:</strong> {product.fabric}
              </p>
              <p>
                <strong>Fit:</strong> {product.fit}
              </p>
              <p>
                <strong>Care:</strong> {product.care}
              </p>
            </div>

            <div className="grid grid-cols-2 gap-3 text-[var(--text-muted)]">
              {/* <div className="flex items-center gap-2">
                <Truck className="w-4 h-4 text-[#C6A46C]" />
                <span>Free delivery above ₹2,999</span>
              </div> */}
              <div className="flex items-center gap-2">
                <ShieldCheck className="w-4 h-4 text-[#C6A46C]" />
                <span>7-day store exchange</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Related Products */}
      {relatedProducts.length > 0 && (
        <section className="mt-16 pt-12 border-t border-[var(--border-subtle)]">
          <h2 className="font-editorial text-3xl font-semibold mb-6">
            Related Menswear
          </h2>
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3.5 sm:gap-6">
            {relatedProducts.map((p) => (
              <ProductCard key={p.id} product={p} />
            ))}
          </div>
        </section>
      )}

      {/* Size Guide Modal */}
      <AnimatePresence>
        {sizeGuideOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setSizeGuideOpen(false)}
              className="fixed inset-0 bg-black/65 backdrop-blur-sm"
            />
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="relative z-10 w-full max-w-xl rounded-2xl bg-[var(--bg-surface)] border border-[var(--border-subtle)] p-6 sm:p-8 shadow-2xl"
            >
              <div className="flex items-center justify-between mb-4">
                <div>
                  <p className="text-[11px] uppercase tracking-[0.2em] text-[#C6A46C] font-semibold">
                    Sizing Reference
                  </p>
                  <h3 className="font-editorial text-2xl font-semibold">
                    Men’s Size Guide
                  </h3>
                </div>
                <button
                  type="button"
                  onClick={() => setSizeGuideOpen(false)}
                  className="p-2 rounded-full border border-[var(--border-subtle)]"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-xs text-left border-collapse">
                  <thead>
                    <tr className="border-b border-[var(--border-subtle)] text-[var(--text-muted)] uppercase">
                      <th className="py-2 pr-4">Size</th>
                      <th className="py-2 pr-4">Chest</th>
                      <th className="py-2 pr-4">Shoulder</th>
                      <th className="py-2 pr-4">Length</th>
                      <th className="py-2">Waist</th>
                    </tr>
                  </thead>
                  <tbody>
                    {SIZE_CHART.map((row) => (
                      <tr
                        key={row.size}
                        className="border-b border-[var(--border-subtle)]/50"
                      >
                        <td className="py-2.5 pr-4 font-semibold text-[#C6A46C]">
                          {row.size}
                        </td>
                        <td className="py-2.5 pr-4">{row.chest}</td>
                        <td className="py-2.5 pr-4">{row.shoulder}</td>
                        <td className="py-2.5 pr-4">{row.length}</td>
                        <td className="py-2.5">{row.waist}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
