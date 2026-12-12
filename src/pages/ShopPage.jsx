import { useEffect, useMemo, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { AnimatePresence, motion } from "framer-motion";
import { Search, SlidersHorizontal, X } from "lucide-react";
import { formatPrice } from "../config/brand";
import { useStore } from "../context/StoreContext";
import ProductCard from "../components/ProductCard";

const SIZES = [
  "S",
  "M",
  "L",
  "XL",
  "XXL",
  "3XL",
  "4XL",
  "5XL",
  "6XL",
  "28",
  "30",
  "32",
  "34",
  "36",
  "38",
  "40",
  "42",
  "44",
  "46",
  "48",
  "50",
];

export default function ShopPage() {
  const { products, categories } = useStore();
  const [searchParams, setSearchParams] = useSearchParams();
  const [selectedCategory, setSelectedCategory] = useState(
    searchParams.get("category") || "all",
  );
  const [selectedSize, setSelectedSize] = useState("All");
  const [selectedColor, setSelectedColor] = useState("All");
  const [onlyAvailable, setOnlyAvailable] = useState(false);
  const [onlyNewArrivals, setOnlyNewArrivals] = useState(false);
  const [onlyDiscounted, setOnlyDiscounted] = useState(false);
  const [maxPrice, setMaxPrice] = useState(12000);
  const [sortBy, setSortBy] = useState(searchParams.get("sort") || "newest");
  const [searchText, setSearchText] = useState(searchParams.get("q") || "");
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);

  useEffect(() => {
    const cat = searchParams.get("category");
    const q = searchParams.get("q");
    const sort = searchParams.get("sort");
    if (cat) setSelectedCategory(cat);
    if (q !== null) setSearchText(q);
    if (sort) setSortBy(sort);
  }, [searchParams]);

  const uniqueColors = useMemo(() => {
    const map = new Map();
    products.forEach((p) => {
      p.colors?.forEach((c) => {
        if (!map.has(c.name)) map.set(c.name, c.hex);
      });
    });
    return Array.from(map.entries()).map(([name, hex]) => ({ name, hex }));
  }, [products]);

  const filteredProducts = useMemo(() => {
    let list = products.filter((p) => {
      if (p.isActive === false) return false;

      if (selectedCategory !== "all") {
        if (selectedCategory === "new-arrivals") {
          if (!p.isNewArrival) return false;
        } else if (
          p.category !== selectedCategory &&
          p.categorySlug !== selectedCategory
        ) {
          return false;
        }
      }

      if (onlyAvailable && !p.isAvailable) return false;
      if (onlyNewArrivals && !p.isNewArrival) return false;
      if (onlyDiscounted && !(p.discountPercentage > 0)) return false;
      if (selectedSize !== "All" && !p.sizes.includes(selectedSize))
        return false;
      if (
        selectedColor !== "All" &&
        !p.colors?.some((c) => c.name === selectedColor)
      ) {
        return false;
      }
      if (p.discountPrice > maxPrice) return false;

      if (searchText.trim()) {
        const q = searchText.toLowerCase();
        const match =
          p.name.toLowerCase().includes(q) ||
          p.description.toLowerCase().includes(q) ||
          (p.categoryName || "").toLowerCase().includes(q) ||
          (p.productCode || "").toLowerCase().includes(q);
        if (!match) return false;
      }
      return true;
    });

    if (sortBy === "price-asc") {
      list = [...list].sort((a, b) => a.discountPrice - b.discountPrice);
    } else if (sortBy === "price-desc") {
      list = [...list].sort((a, b) => b.discountPrice - a.discountPrice);
    } else if (sortBy === "popularity") {
      list = [...list].sort((a, b) => b.popularity - a.popularity);
    } else {
      list = [...list].sort(
        (a, b) => Number(b.isNewArrival) - Number(a.isNewArrival),
      );
    }

    return list;
  }, [
    products,
    selectedCategory,
    onlyAvailable,
    onlyNewArrivals,
    onlyDiscounted,
    selectedSize,
    selectedColor,
    maxPrice,
    sortBy,
    searchText,
  ]);

  const resetFilters = () => {
    setSelectedCategory("all");
    setSelectedSize("All");
    setSelectedColor("All");
    setOnlyAvailable(false);
    setOnlyNewArrivals(false);
    setOnlyDiscounted(false);
    setMaxPrice(12000);
    setSortBy("newest");
    setSearchText("");
    setSearchParams({});
  };

  const FiltersContent = () => (
    <div className="space-y-6">
      <div>
        <h3 className="text-xs uppercase tracking-[0.2em] font-semibold mb-3">
          Categories
        </h3>
        <div className="space-y-1 max-h-64 overflow-y-auto pr-1">
          {categories.map((cat) => (
            <button
              key={cat.id}
              type="button"
              onClick={() => setSelectedCategory(cat.slug || cat.id)}
              className={`w-full text-left px-3 py-2 rounded-lg text-xs tracking-wide transition-colors ${
                selectedCategory === (cat.slug || cat.id)
                  ? "bg-[#111111] text-[#F7F6F2] dark:bg-[#C6A46C] dark:text-[#111111] font-semibold"
                  : "hover:bg-[var(--bg-secondary)]"
              }`}
            >
              {cat.name}
            </button>
          ))}
        </div>
      </div>

      {/* Quick Toggles */}
      {/* <div className="space-y-2.5 pt-2 border-t border-[var(--border-subtle)]">
        <label className="flex items-center justify-between text-xs cursor-pointer">
          <span>In Stock Only</span>
          <input
            type="checkbox"
            checked={onlyAvailable}
            onChange={(e) => setOnlyAvailable(e.target.checked)}
            className="accent-[#C6A46C] w-4 h-4"
          />
        </label>
        <label className="flex items-center justify-between text-xs cursor-pointer">
          <span>New Arrivals</span>
          <input
            type="checkbox"
            checked={onlyNewArrivals}
            onChange={(e) => setOnlyNewArrivals(e.target.checked)}
            className="accent-[#C6A46C] w-4 h-4"
          />
        </label>
        <label className="flex items-center justify-between text-xs cursor-pointer">
          <span>Discounted Items</span>
          <input
            type="checkbox"
            checked={onlyDiscounted}
            onChange={(e) => setOnlyDiscounted(e.target.checked)}
            className="accent-[#C6A46C] w-4 h-4"
          />
        </label>
      </div> */}

      {/* Price Slider */}
      {/* <div>
        <div className="flex items-center justify-between mb-2">
          <h3 className="text-xs uppercase tracking-[0.2em] font-semibold">Max Price</h3>
          <span className="text-xs font-semibold text-[#C6A46C]">
            Up to {formatPrice(maxPrice)}
          </span>
        </div>
        <input
          type="range"
          min={1500}
          max={12000}
          step={500}
          value={maxPrice}
          onChange={(e) => setMaxPrice(Number(e.target.value))}
          className="w-full accent-[#C6A46C] cursor-pointer"
        />
      </div> */}

      {/* Size Filter */}
      <div>
        <h3 className="text-xs uppercase tracking-[0.2em] font-semibold mb-3">
          Size
        </h3>
        <div className="flex flex-wrap gap-1.5">
          {["All", ...SIZES].map((sz) => (
            <button
              key={sz}
              type="button"
              onClick={() => setSelectedSize(sz)}
              className={`min-w-[38px] h-8 px-2.5 rounded-lg text-xs font-semibold border transition-colors ${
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

      {/* Color Filter */}
      {uniqueColors.length > 0 && (
        <div>
          <h3 className="text-xs uppercase tracking-[0.2em] font-semibold mb-3">
            Color
          </h3>
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => setSelectedColor("All")}
              className={`px-3 py-1 rounded-full text-[11px] border ${
                selectedColor === "All"
                  ? "border-[#C6A46C] text-[#C6A46C] font-semibold"
                  : "border-[var(--border-subtle)]"
              }`}
            >
              All
            </button>
            {uniqueColors.map((c) => (
              <button
                key={c.name}
                type="button"
                onClick={() => setSelectedColor(c.name)}
                title={c.name}
                className={`w-6 h-6 rounded-full border-2 transition-transform ${
                  selectedColor === c.name
                    ? "border-[#C6A46C] scale-125"
                    : "border-transparent ring-1 ring-black/20 dark:ring-white/25"
                }`}
                style={{ backgroundColor: c.hex }}
              />
            ))}
          </div>
        </div>
      )}

      <button
        type="button"
        onClick={resetFilters}
        className="w-full py-2.5 rounded-xl border border-[var(--border-subtle)] hover:border-[#C6A46C] text-xs uppercase tracking-[0.18em] font-semibold transition-colors"
      >
        Reset All Filters
      </button>
    </div>
  );

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-14">
      <div className="pb-6 border-b border-[var(--border-subtle)] flex flex-col md:flex-row md:items-end justify-between gap-5">
        <div>
          <p className="text-xs uppercase tracking-[0.24em] text-[#C6A46C] font-semibold">
            Menswear Catalogue
          </p>
          <h1 className="font-editorial text-4xl sm:text-5xl font-semibold mt-1">
            The Collection
          </h1>
        </div>

        <div className="flex flex-col sm:flex-row sm:flex-wrap items-stretch sm:items-center gap-2.5 sm:gap-3 w-full md:w-auto">
          <div className="relative w-full sm:w-64">
            <Search className="w-4 h-4 text-[var(--text-muted)] absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchText}
              onChange={(e) => setSearchText(e.target.value)}
              placeholder="Search products..."
              className="w-full pl-10 pr-4 py-2.5 rounded-full bg-[var(--bg-surface)] border border-[var(--border-subtle)] text-xs outline-none focus:border-[#C6A46C]"
            />
          </div>

          <div className="grid grid-cols-2 gap-2.5 sm:flex sm:items-center sm:gap-3">
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              aria-label="Sort products"
              className="w-full sm:w-auto px-3.5 sm:px-4 py-2.5 rounded-full bg-[var(--bg-surface)] border border-[var(--border-subtle)] text-xs font-medium outline-none focus:border-[#C6A46C]"
            >
              {/* <option value="newest">Sort: Newest</option>
              <option value="popularity">Sort: Popularity</option> */}
              <option value="price-asc">Price: Low to High</option>
              <option value="price-desc">Price: High to Low</option>
            </select>

            <button
              type="button"
              onClick={() => setMobileFiltersOpen(true)}
              className="lg:hidden w-full sm:w-auto inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-full border border-[var(--border-subtle)] text-xs uppercase tracking-[0.16em] font-semibold"
            >
              <SlidersHorizontal className="w-3.5 h-3.5" />
              Filters
            </button>
          </div>
        </div>
      </div>

      <div className="pt-8 grid grid-cols-1 lg:grid-cols-12 gap-8">
        <aside className="hidden lg:block lg:col-span-3">
          <div className="sticky top-24 p-5 rounded-2xl bg-[var(--bg-surface)] border border-[var(--border-subtle)]">
            <FiltersContent />
          </div>
        </aside>

        <div className="lg:col-span-9">
          <p className="text-xs uppercase tracking-[0.18em] text-[var(--text-muted)] mb-5">
            Showing {filteredProducts.length}{" "}
            {filteredProducts.length === 1 ? "product" : "products"}
          </p>

          {filteredProducts.length === 0 ? (
            <div className="py-16 text-center rounded-2xl border border-dashed border-[var(--border-subtle)] space-y-4">
              <p className="font-editorial text-3xl">
                No matching products found
              </p>
              <button
                type="button"
                onClick={resetFilters}
                className="px-6 py-3 rounded-lg bg-[#111111] text-[#F7F6F2] dark:bg-[#C6A46C] dark:text-[#111111] text-xs uppercase tracking-[0.18em] font-semibold"
              >
                Reset Filters
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3.5 sm:gap-6">
              {filteredProducts.map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
          )}
        </div>
      </div>

      <AnimatePresence>
        {mobileFiltersOpen && (
          <div className="fixed inset-0 z-50 lg:hidden">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setMobileFiltersOpen(false)}
              className="fixed inset-0 bg-black/60 backdrop-blur-sm"
            />
            <motion.aside
              initial={{ x: "100%" }}
              animate={{ x: 0 }}
              exit={{ x: "100%" }}
              transition={{ type: "tween", duration: 0.25 }}
              className="fixed top-0 right-0 bottom-0 w-[85%] max-w-sm bg-[var(--bg-primary)] p-6 overflow-y-auto shadow-2xl"
            >
              <div className="flex items-center justify-between pb-4 mb-5 border-b border-[var(--border-subtle)]">
                <h2 className="font-editorial text-2xl font-semibold">
                  Filters
                </h2>
                <button
                  type="button"
                  onClick={() => setMobileFiltersOpen(false)}
                  className="p-2 rounded-lg border border-[var(--border-subtle)]"
                  aria-label="Close filters"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
              <FiltersContent />
            </motion.aside>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
