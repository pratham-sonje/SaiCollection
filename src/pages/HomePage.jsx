import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import {
  ArrowRight,
  Instagram,
  MapPin,
  MessageCircle,
  Phone,
} from "lucide-react";
import { BRAND_CONFIG } from "../config/brand";
import {
  INSTAGRAM_GALLERY,
  OCCASION_EDITS,
  STORY_MILESTONES,
} from "../data/content";
import { useStore } from "../context/StoreContext";
import { assetUrl } from "../utils/assetUrl";
import ProductCard from "../components/ProductCard";

export default function HomePage() {
  const { products, categories, storeSettings, showToast } = useStore();
  const [activeTab, setActiveTab] = useState("all");
  const [email, setEmail] = useState("");

  const displayCategories = categories.filter(
    (c) => c.slug !== "all" && c.slug !== "new-arrivals",
  );
  const bestSellers = products
    .filter((p) => p.isBestSeller && p.isActive)
    .slice(0, 4);

  const showcasedProducts = useMemo(() => {
    const active = products.filter((p) => p.isActive);
    if (activeTab === "all") return active.slice(0, 4);
    if (activeTab === "new-arrivals")
      return active.filter((p) => p.isNewArrival).slice(0, 4);
    return active.filter((p) => p.category === activeTab).slice(0, 4);
  }, [activeTab, products]);

  const handleNewsletter = (e) => {
    e.preventDefault();
    if (!email.trim() || !email.includes("@")) {
      showToast("Please enter a valid email address", "info");
      return;
    }
    showToast(`Subscribed! Welcome to ${storeSettings.brandName}.`);
    setEmail("");
  };

  return (
    <div className="overflow-x-clip">
      {/* 1. Split Editorial Hero */}
      {/* <section className="bg-[var(--bg-secondary)]/70 border-b border-[var(--border-subtle)]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-14 lg:py-16 grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
          <div className="lg:col-span-6 space-y-5 order-2 lg:order-1">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[var(--bg-surface)] border border-[var(--border-subtle)] text-[11px] uppercase tracking-[0.2em] text-[#C6A46C] font-semibold">
              {storeSettings.brandName} • Est. {BRAND_CONFIG.established}
            </div>

            <h1 className="font-editorial text-4xl sm:text-6xl lg:text-[64px] font-semibold leading-[1.04] tracking-tight">
              {storeSettings.tagline}
            </h1>

            <p className="text-sm sm:text-base text-[var(--text-muted)] max-w-lg leading-relaxed">
              Explore formal &amp; casual shirts, tailored trousers, slim denim,
              party blazers, and ethnic wear — order directly on WhatsApp or
              visit our showroom in Malegaon.
            </p>

            <div className="flex flex-wrap items-center gap-3 pt-1">
              <Link
                to="/shop"
                className="px-6 py-3.5 rounded-lg bg-[#111111] text-[#F7F6F2] dark:bg-[#C6A46C] dark:text-[#111111] text-xs uppercase tracking-[0.18em] font-semibold inline-flex items-center gap-2 hover:opacity-90 transition-opacity"
              >
                Shop Now <ArrowRight className="w-4 h-4" />
              </Link>
              <Link
                to="/contact"
                className="px-6 py-3.5 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] hover:border-[#C6A46C] text-xs uppercase tracking-[0.18em] font-semibold transition-colors"
              >
                Visit Showroom
              </Link>
            </div>

            <div className="grid grid-cols-3 gap-4 pt-5 border-t border-[var(--border-subtle)]">
              <div>
                <p className="font-editorial text-2xl font-semibold text-[#C6A46C]">
                  2014
                </p>
                <p className="text-[11px] text-[var(--text-muted)]">
                  Serving Malegaon
                </p>
              </div>
              <div>
                <p className="font-editorial text-2xl font-semibold text-[#C6A46C]">
                  WhatsApp
                </p>
                <p className="text-[11px] text-[var(--text-muted)]">
                  Direct Ordering
                </p>
              </div>
              <div>
                <p className="font-editorial text-2xl font-semibold text-[#C6A46C]">
                  Free
                </p>
                <p className="text-[11px] text-[var(--text-muted)]">
                  Delivery ₹2,999+
                </p>
              </div>
            </div>
          </div>

          <div className="lg:col-span-6 order-1 lg:order-2">
            <div className="aspect-[4/4.3] sm:aspect-[4/4.5] rounded-2xl overflow-hidden border border-[var(--border-subtle)] bg-[var(--bg-surface)] shadow-sm">
              <img
                src={assetUrl("images/hero-model.jpg")}
                alt={`${storeSettings.brandName} Men's Fashion`}
                className="w-full h-full object-cover object-top"
              />
            </div>
          </div>
        </div>
      </section> */}

      {/* 2. Shop by Category */}
      <section className="py-12 sm:py-16 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-end justify-between gap-4 mb-6 sm:mb-8">
          <div>
            <p className="text-[11px] uppercase tracking-[0.22em] text-[#C6A46C] font-semibold">
              Wardrobe Departments
            </p>
            <h2 className="font-editorial text-3xl sm:text-4xl font-semibold mt-1">
              Shop by Category
            </h2>
          </div>
          <Link
            to="/shop"
            className="text-xs uppercase tracking-[0.16em] font-semibold hover:text-[#C6A46C] transition-colors inline-flex items-center gap-1"
          >
            All Categories <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3.5 sm:gap-5">
          {displayCategories.slice(0, 10).map((cat) => (
            <Link
              key={cat.id}
              to={`/shop?category=${cat.slug}`}
              className="group rounded-xl bg-[var(--bg-surface)] border border-[var(--border-subtle)] overflow-hidden hover:border-[#C6A46C]/60 transition-all"
            >
              <div className="aspect-[4/5] bg-[var(--bg-secondary)] overflow-hidden">
                <img
                  src={assetUrl(cat.image)}
                  alt={cat.name}
                  loading="lazy"
                  className="w-full h-full object-cover object-top group-hover:scale-105 transition-transform duration-500"
                />
              </div>
              <div className="p-3 sm:p-3.5">
                <h3 className="text-xs sm:text-sm font-semibold group-hover:text-[#C6A46C] transition-colors truncate">
                  {cat.name}
                </h3>
                <p className="text-[11px] text-[var(--text-muted)] truncate mt-0.5">
                  {cat.subtitle}
                </p>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* 3. New Season Arrivals */}
      <section className="py-12 sm:py-16 bg-[var(--bg-secondary)]/45 border-y border-[var(--border-subtle)]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-6">
            <div>
              <p className="text-[11px] uppercase tracking-[0.22em] text-[#C6A46C] font-semibold">
                Curated Selection
              </p>
              <h2 className="font-editorial text-3xl sm:text-4xl font-semibold mt-1">
                New Arrivals
              </h2>
            </div>

            <Link
              to="/shop"
              className="text-xs uppercase tracking-[0.16em] font-semibold hover:text-[#C6A46C] inline-flex items-center gap-1 self-start sm:self-auto"
            >
              Browse Full Store <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-4 mb-4">
            {categories.slice(0, 7).map((cat) => (
              <button
                key={cat.id}
                type="button"
                onClick={() => setActiveTab(cat.slug)}
                className={`shrink-0 px-4 py-2 rounded-lg text-xs font-medium transition-colors border ${
                  activeTab === cat.slug
                    ? "bg-[#111111] text-[#F7F6F2] dark:bg-[#C6A46C] dark:text-[#111111] border-transparent"
                    : "bg-[var(--bg-surface)] text-[var(--text-primary)] border-[var(--border-subtle)] hover:border-[#C6A46C]"
                }`}
              >
                {cat.name}
              </button>
            ))}
          </div>

          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3.5 sm:gap-6">
            {showcasedProducts.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        </div>
      </section>

      {/* 4. Shop by Occasion */}
      <section className="py-12 sm:py-16 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="mb-8">
          <p className="text-[11px] uppercase tracking-[0.22em] text-[#C6A46C] font-semibold">
            Style Guide
          </p>
          <h2 className="font-editorial text-3xl sm:text-4xl font-semibold mt-1">
            Shop by Occasion
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          {OCCASION_EDITS.map((edit) => (
            <Link
              key={edit.id}
              to={edit.to
                .replace("shirts", "formal-shirts")
                .replace("ethnic", "ethnic-wear")
                .replace("trousers", "jeans")}
              className="group rounded-2xl bg-[var(--bg-surface)] border border-[var(--border-subtle)] overflow-hidden flex flex-row md:flex-col hover:border-[#C6A46C]/60 transition-colors"
            >
              <div className="w-32 sm:w-40 md:w-full aspect-[3/4] md:aspect-[4/3] bg-[var(--bg-secondary)] shrink-0 overflow-hidden">
                <img
                  src={assetUrl(edit.image)}
                  alt={edit.title}
                  loading="lazy"
                  className="w-full h-full object-cover object-top group-hover:scale-105 transition-transform duration-500"
                />
              </div>
              <div className="p-4 sm:p-5 flex flex-col justify-center space-y-1.5">
                <span className="text-[10px] uppercase tracking-[0.2em] text-[#C6A46C] font-semibold">
                  {edit.label}
                </span>
                <h3 className="font-editorial text-xl sm:text-2xl font-semibold group-hover:text-[#C6A46C] transition-colors">
                  {edit.title}
                </h3>
                <p className="text-xs sm:text-sm text-[var(--text-muted)] line-clamp-2">
                  {edit.description}
                </p>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* 5. Best Sellers */}
      <section className="py-12 sm:py-16 bg-[var(--bg-secondary)]/45 border-y border-[var(--border-subtle)]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-end justify-between gap-4 mb-8">
            <div>
              <p className="text-[11px] uppercase tracking-[0.22em] text-[#C6A46C] font-semibold">
                Most Popular
              </p>
              <h2 className="font-editorial text-3xl sm:text-4xl font-semibold mt-1">
                Best Sellers
              </h2>
            </div>
            <Link
              to="/shop?sort=popularity"
              className="text-xs uppercase tracking-[0.16em] font-semibold hover:text-[#C6A46C] inline-flex items-center gap-1"
            >
              View All <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3.5 sm:gap-6">
            {bestSellers.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        </div>
      </section>

      {/* 6. Malegaon Flagship Store */}
      {/* <section className="py-12 sm:py-16 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="rounded-2xl bg-[var(--bg-surface)] border border-[var(--border-subtle)] overflow-hidden grid grid-cols-1 lg:grid-cols-12">
          <div className="lg:col-span-6 aspect-[16/10] lg:aspect-auto bg-[var(--bg-secondary)]">
            <img
              src={assetUrl('images/story-atelier.jpg')}
              alt="Sai Collection Showroom Malegaon"
              loading="lazy"
              className="w-full h-full object-cover"
            />
          </div>

          <div className="lg:col-span-6 p-6 sm:p-10 space-y-5 flex flex-col justify-center">
            <p className="text-[11px] uppercase tracking-[0.22em] text-[#C6A46C] font-semibold">
              Flagship Showroom • Est. {BRAND_CONFIG.established}
            </p>
            <h2 className="font-editorial text-3xl sm:text-4xl font-semibold">
              Visit {storeSettings.brandName} in Malegaon
            </h2>
            <p className="text-sm text-[var(--text-muted)] leading-relaxed">
              Experience our complete range of formal shirts, wedding Bandhgalas, blazers, denim,
              and seasonal jackets with personal styling assistance.
            </p>

            <div className="space-y-2.5 pt-1 text-xs sm:text-sm">
              <p className="flex items-start gap-2.5 text-[var(--text-muted)]">
                <MapPin className="w-4 h-4 text-[#C6A46C] shrink-0 mt-0.5" />
                <span>{storeSettings.address}</span>
              </p>
              <div className="flex flex-wrap gap-4 pt-1">
                <a
                  href={`tel:+91${storeSettings.callNumber}`}
                  className="inline-flex items-center gap-1.5 font-medium hover:text-[#C6A46C]"
                >
                  <Phone className="w-3.5 h-3.5 text-[#C6A46C]" />
                  +91 {storeSettings.callNumber}
                </a>
                <a
                  href={`https://wa.me/${storeSettings.whatsappNumber}`}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1.5 font-medium text-emerald-600 dark:text-emerald-400 hover:underline"
                >
                  <MessageCircle className="w-3.5 h-3.5" />
                  WhatsApp Us
                </a>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-3 border-t border-[var(--border-subtle)]">
              {STORY_MILESTONES.map((m) => (
                <div key={m.number}>
                  <p className="text-xs font-semibold">{m.title}</p>
                  <p className="text-[11px] text-[var(--text-muted)] mt-0.5">{m.description}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section> */}

      {/* 7. Instagram Style Feed */}
      <section className="py-12 sm:py-16 border-t border-[var(--border-subtle)] max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-end justify-between gap-4 mb-6">
          <div>
            <p className="text-[11px] uppercase tracking-[0.22em] text-[#C6A46C] font-semibold inline-flex items-center gap-1.5">
              <Instagram className="w-3.5 h-3.5" />@
              {storeSettings.instagramHandle}
            </p>
            <h2 className="font-editorial text-2xl sm:text-3xl font-semibold mt-1">
              From Our Instagram
            </h2>
          </div>
          <a
            href={`https://instagram.com/${storeSettings.instagramHandle}`}
            target="_blank"
            rel="noreferrer"
            className="text-xs uppercase tracking-[0.16em] font-semibold hover:text-[#C6A46C] inline-flex items-center gap-1"
          >
            Follow <ArrowRight className="w-3.5 h-3.5" />
          </a>
        </div>

        <div className="grid grid-cols-3 lg:grid-cols-6 gap-2.5 sm:gap-4">
          {INSTAGRAM_GALLERY.map((post) => (
            <a
              key={post.id}
              href={`https://instagram.com/${storeSettings.instagramHandle}`}
              target="_blank"
              rel="noreferrer"
              className="group aspect-[3/4] rounded-xl overflow-hidden bg-[var(--bg-secondary)] border border-[var(--border-subtle)]"
            >
              <img
                src={assetUrl(post.image)}
                alt={post.caption}
                loading="lazy"
                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
              />
            </a>
          ))}
        </div>
      </section>

      {/* 8. Newsletter */}
      {/* <section className="py-12 sm:py-16 border-t border-[var(--border-subtle)] bg-[var(--bg-secondary)]/45">
        <div className="max-w-lg mx-auto px-4 text-center space-y-3">
          <p className="text-[11px] uppercase tracking-[0.22em] text-[#C6A46C] font-semibold">
            Newsletter
          </p>
          <h2 className="font-editorial text-3xl sm:text-4xl font-semibold">
            Get New Collection Alerts
          </h2>
          <p className="text-xs sm:text-sm text-[var(--text-muted)]">
            Be the first to know about fresh arrivals and seasonal festive
            offers.
          </p>

          <form
            onSubmit={handleNewsletter}
            className="pt-3 flex flex-col sm:flex-row gap-2.5"
          >
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="Enter your email"
              aria-label="Email address"
              className="flex-1 px-4 py-3 rounded-lg bg-[var(--bg-surface)] border border-[var(--border-subtle)] text-sm outline-none focus:border-[#C6A46C]"
            />
            <button
              type="submit"
              className="px-6 py-3 rounded-lg bg-[#111111] text-[#F7F6F2] dark:bg-[#C6A46C] dark:text-[#111111] text-xs uppercase tracking-[0.18em] font-semibold hover:opacity-90 transition-opacity"
            >
              Subscribe
            </button>
          </form>
        </div>
      </section> */}
    </div>
  );
}
