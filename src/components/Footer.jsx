import { Link } from 'react-router-dom';
import { Instagram, Lock, MapPin, MessageCircle, Phone, ArrowUpRight } from 'lucide-react';
import { BRAND_CONFIG } from '../config/brand';
import { useStore } from '../context/StoreContext';
import { buildGeneralWhatsAppUrl } from '../utils/whatsapp';

export default function Footer() {
  const { storeSettings } = useStore();
  const generalWhatsAppUrl = buildGeneralWhatsAppUrl({
    whatsappNumber: storeSettings.whatsappNumber,
    brandName: storeSettings.brandName,
  });

  return (
    <footer className="bg-[#111111] text-[#F7F6F2] border-t border-[#C6A46C]/20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-10 pb-10 border-b border-white/10">
          <div className="space-y-4">
            <div>
              <h2 className="font-editorial text-3xl tracking-[0.1em] uppercase font-semibold">
                {storeSettings.brandName}
              </h2>
              <p className="text-[10px] tracking-[0.28em] uppercase text-[#C6A46C] mt-1">
                Men’s Wear • Est. {BRAND_CONFIG.established}
              </p>
            </div>
            <p className="text-sm text-white/70 leading-relaxed">
              Formal shirts, tailored trousers, slim denim, party blazers, and festive ethnic
              collections — order effortlessly on WhatsApp.
            </p>
            <div className="flex items-center gap-3 pt-1">
              <a
                href={`https://instagram.com/${storeSettings.instagramHandle}`}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-2 px-3.5 py-2 rounded-full border border-white/15 hover:border-[#C6A46C] hover:text-[#C6A46C] text-xs transition-colors"
              >
                <Instagram className="w-3.5 h-3.5" />@{storeSettings.instagramHandle}
              </a>
              <a
                href={generalWhatsAppUrl}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-2 px-3.5 py-2 rounded-full border border-white/15 hover:border-emerald-400 hover:text-emerald-400 text-xs transition-colors"
              >
                <MessageCircle className="w-3.5 h-3.5" />
                WhatsApp
              </a>
            </div>
          </div>

          <div>
            <h3 className="text-xs uppercase tracking-[0.22em] text-[#C6A46C] font-semibold mb-4">
              Categories
            </h3>
            <ul className="space-y-2 text-sm text-white/75">
              <li>
                <Link to="/shop?category=formal-shirts" className="hover:text-[#C6A46C]">
                  Formal Shirts
                </Link>
              </li>
              <li>
                <Link to="/shop?category=casual-shirts" className="hover:text-[#C6A46C]">
                  Casual Shirts
                </Link>
              </li>
              <li>
                <Link to="/shop?category=trousers" className="hover:text-[#C6A46C]">
                  Trousers &amp; Jeans
                </Link>
              </li>
              <li>
                <Link to="/shop?category=blazers" className="hover:text-[#C6A46C]">
                  Blazers &amp; Party Wear
                </Link>
              </li>
              <li>
                <Link to="/shop?category=ethnic-wear" className="hover:text-[#C6A46C]">
                  Ethnic Wear
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="text-xs uppercase tracking-[0.22em] text-[#C6A46C] font-semibold mb-4">
              Store &amp; Admin
            </h3>
            <ul className="space-y-2 text-sm text-white/75">
              <li>
                <Link to="/about" className="hover:text-[#C6A46C]">
                  About Us
                </Link>
              </li>
              <li>
                <Link to="/contact" className="hover:text-[#C6A46C]">
                  Contact &amp; Location
                </Link>
              </li>
              <li>
                <Link to="/wishlist" className="hover:text-[#C6A46C]">
                  Wishlist
                </Link>
              </li>
              <li>
                <Link to="/cart" className="hover:text-[#C6A46C]">
                  Shopping Bag
                </Link>
              </li>
              <li>
                <Link
                  to="/admin/login"
                  className="hover:text-[#C6A46C] inline-flex items-center gap-1.5 text-white/60"
                >
                  <Lock className="w-3 h-3" /> Owner Admin Login
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="text-xs uppercase tracking-[0.22em] text-[#C6A46C] font-semibold mb-4">
              Flagship Showroom
            </h3>
            <div className="space-y-3 text-sm text-white/75">
              <a
                href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
                  `${storeSettings.brandName}, ${storeSettings.address}`
                )}`}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-start gap-2.5 hover:text-[#C6A46C] transition-colors"
              >
                <MapPin className="w-4 h-4 text-[#C6A46C] shrink-0 mt-1" />
                <span>{storeSettings.address}</span>
              </a>
              <p className="flex items-center gap-2.5">
                <Phone className="w-4 h-4 text-[#C6A46C] shrink-0" />
                <a href={`tel:+91${storeSettings.callNumber}`} className="hover:text-[#C6A46C]">
                  +91 {storeSettings.callNumber}
                </a>
              </p>
              <p className="flex items-center gap-2.5">
                <MessageCircle className="w-4 h-4 text-emerald-400 shrink-0" />
                <a
                  href={generalWhatsAppUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="hover:text-emerald-400 inline-flex items-center gap-1"
                >
                  Order via WhatsApp <ArrowUpRight className="w-3.5 h-3.5" />
                </a>
              </p>
              <p className="text-xs text-white/50 pt-1">{BRAND_CONFIG.hours}</p>
            </div>
          </div>
        </div>

        <div className="pt-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-white/50">
          <p>
            © {new Date().getFullYear()} {storeSettings.brandName}. All rights reserved.
          </p>
          <p className="tracking-[0.18em] uppercase">Malegaon (Nashik) • Men’s Fashion</p>
        </div>
      </div>
    </footer>
  );
}
