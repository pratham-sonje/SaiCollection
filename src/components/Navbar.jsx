import { useEffect, useState } from "react";
import { Link, NavLink, useLocation } from "react-router-dom";
import { AnimatePresence, motion } from "framer-motion";
import {
  Heart,
  Menu,
  Moon,
  Search,
  ShoppingBag,
  Sun,
  X,
  Phone,
  Instagram,
  MapPin,
} from "lucide-react";
import { BRAND_CONFIG } from "../config/brand";
import { useTheme } from "../context/ThemeContext";
import { useStore } from "../context/StoreContext";

const NAV_LINKS = [
  { label: "Home", to: "/" },
  { label: "Shop", to: "/shop" },
  { label: "About", to: "/about" },
  { label: "Contact", to: "/contact" },
];

export default function Navbar() {
  const { isDark, toggleTheme } = useTheme();
  const { cartCount, wishlist, setIsSearchOpen } = useStore();
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const location = useLocation();

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    setMobileOpen(false);
  }, [location.pathname, location.hash]);

  return (
    <>
      <header
        className={`sticky top-0 z-40 w-full transition-colors duration-300 bg-[#F7F6F2]/95 dark:bg-[#121212]/95 backdrop-blur-md border-b ${
          scrolled
            ? "border-[var(--border-subtle)] shadow-xs"
            : "border-[var(--border-subtle)]/50"
        }`}
      >
        <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 h-14 sm:h-16 flex items-center justify-between gap-1.5 sm:gap-2">
          {/* Left: Mobile Menu + Brand Logo */}
          <div className="flex items-center gap-1 sm:gap-2 min-w-0">
            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              className="lg:hidden p-1.5 sm:p-2 -ml-1 sm:-ml-2 rounded-lg hover:bg-black/5 dark:hover:bg-white/10 transition-colors shrink-0"
              aria-label="Open navigation menu"
            >
              <Menu className="w-5 h-5" />
            </button>

            <Link
              to="/"
              className="flex flex-col leading-none min-w-0"
              aria-label={BRAND_CONFIG.brandName}
            >
              <span className="font-editorial text-[15px] sm:text-2xl font-semibold tracking-[0.06em] sm:tracking-[0.12em] uppercase whitespace-nowrap">
                {BRAND_CONFIG.brandName}
              </span>
              <span className="hidden sm:block text-[9px] tracking-[0.28em] uppercase text-[#C6A46C] mt-0.5">
                Est. {BRAND_CONFIG.established}
              </span>
            </Link>
          </div>

          {/* Center: Desktop Nav Links */}
          <nav
            className="hidden lg:flex items-center gap-8"
            aria-label="Main navigation"
          >
            {NAV_LINKS.map((item) => {
              const isActive = location.pathname === item.to;

              return (
                <NavLink
                  key={item.to}
                  to={item.to}
                  className={`relative py-2 text-xs uppercase tracking-[0.18em] font-medium transition-colors ${
                    isActive
                      ? "text-[#C6A46C]"
                      : "text-[var(--text-primary)] hover:text-[#C6A46C]"
                  }`}
                >
                  {item.label}
                </NavLink>
              );
            })}
          </nav>

          {/* Right: Search, Theme, Wishlist, Cart */}
          <div className="flex items-center gap-0.5 sm:gap-2 shrink-0">
            <button
              type="button"
              onClick={() => setIsSearchOpen(true)}
              className="p-1.5 sm:p-2 rounded-full hover:bg-black/5 dark:hover:bg-white/10 transition-colors"
              aria-label="Search products"
            >
              <Search className="w-[18px] h-[18px]" />
            </button>

            <button
              type="button"
              onClick={toggleTheme}
              className="p-1.5 sm:p-2 rounded-full hover:bg-black/5 dark:hover:bg-white/10 transition-colors"
              aria-label={
                isDark ? "Switch to light mode" : "Switch to dark mode"
              }
            >
              {isDark ? (
                <Sun className="w-[18px] h-[18px] text-[#C6A46C]" />
              ) : (
                <Moon className="w-[18px] h-[18px]" />
              )}
            </button>

            <Link
              to="/wishlist"
              className="relative p-1.5 sm:p-2 rounded-full hover:bg-black/5 dark:hover:bg-white/10 transition-colors"
              aria-label="Wishlist"
            >
              <Heart className="w-[18px] h-[18px]" />
              {wishlist.length > 0 && (
                <span className="absolute top-0.5 right-0.5 min-w-[15px] h-[15px] px-1 rounded-full bg-[#C6A46C] text-[#111111] text-[9px] font-bold flex items-center justify-center">
                  {wishlist.length}
                </span>
              )}
            </Link>

            <Link
              to="/cart"
              className="relative p-1.5 sm:p-2 rounded-full hover:bg-black/5 dark:hover:bg-white/10 transition-colors"
              aria-label="Shopping Bag"
            >
              <ShoppingBag className="w-[18px] h-[18px]" />
              {cartCount > 0 && (
                <span className="absolute top-0.5 right-0.5 min-w-[15px] h-[15px] px-1 rounded-full bg-[#111111] text-[#F7F6F2] dark:bg-[#C6A46C] dark:text-[#111111] text-[9px] font-bold flex items-center justify-center">
                  {cartCount}
                </span>
              )}
            </Link>
          </div>
        </div>
      </header>

      {/* Mobile Slide-In Navigation Drawer */}
      <AnimatePresence>
        {mobileOpen && (
          <div className="fixed inset-0 z-50 lg:hidden">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setMobileOpen(false)}
              className="fixed inset-0 bg-black/50 backdrop-blur-xs"
            />
            <motion.aside
              initial={{ x: "-100%" }}
              animate={{ x: 0 }}
              exit={{ x: "-100%" }}
              transition={{ type: "tween", duration: 0.25 }}
              className="fixed top-0 left-0 bottom-0 w-[82%] max-w-xs bg-[var(--bg-primary)] text-[var(--text-primary)] p-6 flex flex-col justify-between shadow-2xl overflow-y-auto"
            >
              <div>
                <div className="flex items-center justify-between pb-4 border-b border-[var(--border-subtle)]">
                  <div>
                    <p className="font-editorial text-xl tracking-[0.12em] uppercase font-semibold">
                      {BRAND_CONFIG.brandName}
                    </p>
                    <p className="text-[10px] tracking-[0.22em] uppercase text-[#C6A46C]">
                      Men’s Store
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setMobileOpen(false)}
                    className="p-2 rounded-lg border border-[var(--border-subtle)]"
                    aria-label="Close mobile menu"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>

                <nav className="mt-5 flex flex-col">
                  {NAV_LINKS.map((item) => (
                    <Link
                      key={item.to}
                      to={item.to}
                      className="py-3.5 text-sm tracking-[0.14em] uppercase font-medium border-b border-[var(--border-subtle)]/60 flex items-center justify-between hover:text-[#C6A46C]"
                    >
                      <span>{item.label}</span>
                      <span className="text-xs text-[#C6A46C]">→</span>
                    </Link>
                  ))}
                  <Link
                    to="/wishlist"
                    className="py-3.5 text-sm tracking-[0.14em] uppercase font-medium border-b border-[var(--border-subtle)]/60 flex items-center justify-between hover:text-[#C6A46C]"
                  >
                    <span>Wishlist ({wishlist.length})</span>
                    <Heart className="w-4 h-4 text-[#C6A46C]" />
                  </Link>
                  <Link
                    to="/cart"
                    className="py-3.5 text-sm tracking-[0.14em] uppercase font-medium border-b border-[var(--border-subtle)]/60 flex items-center justify-between hover:text-[#C6A46C]"
                  >
                    <span>Bag ({cartCount})</span>
                    <ShoppingBag className="w-4 h-4 text-[#C6A46C]" />
                  </Link>
                </nav>

                <div className="mt-5 flex items-center justify-between py-3 px-4 rounded-xl bg-[var(--bg-secondary)]">
                  <span className="text-xs uppercase tracking-[0.16em] font-medium">
                    Theme
                  </span>
                  <button
                    type="button"
                    onClick={toggleTheme}
                    className="inline-flex items-center gap-2 text-xs uppercase tracking-wider font-semibold text-[#C6A46C]"
                  >
                    {isDark ? (
                      <Sun className="w-4 h-4" />
                    ) : (
                      <Moon className="w-4 h-4" />
                    )}
                    {isDark ? "Light" : "Dark"}
                  </button>
                </div>
              </div>

              <div className="pt-5 border-t border-[var(--border-subtle)] space-y-2 text-xs text-[var(--text-muted)]">
                <p className="flex items-start gap-2">
                  <MapPin className="w-4 h-4 text-[#C6A46C] shrink-0 mt-0.5" />
                  <span>{BRAND_CONFIG.address}</span>
                </p>
                <div className="flex flex-wrap items-center gap-4 pt-1">
                  <a
                    href={BRAND_CONFIG.callHref}
                    className="inline-flex items-center gap-1.5 hover:text-[#C6A46C]"
                  >
                    <Phone className="w-3.5 h-3.5 text-[#C6A46C]" />
                    {BRAND_CONFIG.callNumber}
                  </a>
                  <a
                    href={BRAND_CONFIG.instagramUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1.5 hover:text-[#C6A46C]"
                  >
                    <Instagram className="w-3.5 h-3.5 text-[#C6A46C]" />@
                    {BRAND_CONFIG.instagramHandle}
                  </a>
                </div>
              </div>
            </motion.aside>
          </div>
        )}
      </AnimatePresence>
    </>
  );
}
