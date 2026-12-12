import { useState } from "react";
import {
  Clock,
  Instagram,
  MapPin,
  MessageCircle,
  Phone,
  Send,
} from "lucide-react";
import { BRAND_CONFIG } from "../config/brand";
import { useStore } from "../context/StoreContext";
import StoreLocationMap from "../components/StoreLocationMap";
import { buildGeneralWhatsAppUrl } from "../utils/whatsapp";

export default function ContactPage() {
  const { showToast, storeSettings } = useStore();
  const [form, setForm] = useState({
    name: "",
    phone: "",
    subject: "",
    message: "",
  });

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!form.name.trim() || !form.message.trim()) {
      showToast("Please enter your name and message", "info");
      return;
    }
    showToast(
      `Message received! Our ${BRAND_CONFIG.brandName} concierge will contact you.`,
    );
    setForm({ name: "", phone: "", subject: "", message: "" });
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 sm:py-20">
      <div className="max-w-2xl mb-14">
        <p className="text-xs uppercase tracking-[0.28em] text-[#C6A46C] font-semibold">
          Boutique Concierge
        </p>
        <h1 className="font-editorial text-4xl sm:text-6xl font-semibold mt-2">
          Visit {BRAND_CONFIG.brandName}
        </h1>
        <p className="text-sm sm:text-base text-[var(--text-muted)] mt-3 leading-relaxed">
          Book a personal styling session, inquire about wedding &amp; festive
          Bandhgalas, or visit our flagship store in Malegaon.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
        {/* Direct Contact Details */}
        <div className="lg:col-span-5 space-y-5">
          <div className="p-6 rounded-2xl bg-[var(--bg-surface)] border border-[var(--border-subtle)] space-y-5">
            <div className="flex items-start gap-4">
              <div className="w-10 h-10 rounded-full bg-[#C6A46C]/15 text-[#C6A46C] flex items-center justify-center shrink-0">
                <MapPin className="w-5 h-5" />
              </div>
              <div>
                <h2 className="text-xs uppercase tracking-[0.2em] font-semibold">
                  Showroom Address
                </h2>
                <p className="text-sm text-[var(--text-muted)] mt-1">
                  {BRAND_CONFIG.address}
                </p>
              </div>
            </div>

            <div className="flex items-start gap-4">
              <div className="w-10 h-10 rounded-full bg-[#C6A46C]/15 text-[#C6A46C] flex items-center justify-center shrink-0">
                <Phone className="w-5 h-5" />
              </div>
              <div>
                <h2 className="text-xs uppercase tracking-[0.2em] font-semibold">
                  Direct Call
                </h2>
                <a
                  href={BRAND_CONFIG.callHref}
                  className="text-sm text-[var(--text-muted)] hover:text-[#C6A46C] mt-1 block"
                >
                  +91 {BRAND_CONFIG.callNumber}
                </a>
              </div>
            </div>

            <div className="flex items-start gap-4">
              <div className="w-10 h-10 rounded-full bg-[#C6A46C]/15 text-[#C6A46C] flex items-center justify-center shrink-0">
                <MessageCircle className="w-5 h-5" />
              </div>
              <div>
                <h2 className="text-xs uppercase tracking-[0.2em] font-semibold">
                  WhatsApp Styling
                </h2>
                <a
                  href={buildGeneralWhatsAppUrl({
                    whatsappNumber: storeSettings.whatsappNumber,
                    brandName: storeSettings.brandName,
                  })}
                  target="_blank"
                  rel="noreferrer"
                  className="text-sm text-[#C6A46C] hover:underline mt-1 block"
                >
                  +{String(storeSettings.whatsappNumber || BRAND_CONFIG.whatsappNumber).replace(/^91(\d{10})$/, '91 $1')} — Chat Now
                </a>
              </div>
            </div>

            <div className="flex items-start gap-4">
              <div className="w-10 h-10 rounded-full bg-[#C6A46C]/15 text-[#C6A46C] flex items-center justify-center shrink-0">
                <Instagram className="w-5 h-5" />
              </div>
              <div>
                <h2 className="text-xs uppercase tracking-[0.2em] font-semibold">
                  Instagram
                </h2>
                <a
                  href={BRAND_CONFIG.instagramUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="text-sm text-[var(--text-muted)] hover:text-[#C6A46C] mt-1 block"
                >
                  @{BRAND_CONFIG.instagramHandle}
                </a>
              </div>
            </div>

            <div className="flex items-start gap-4">
              <div className="w-10 h-10 rounded-full bg-[#C6A46C]/15 text-[#C6A46C] flex items-center justify-center shrink-0">
                <Clock className="w-5 h-5" />
              </div>
              <div>
                <h2 className="text-xs uppercase tracking-[0.2em] font-semibold">
                  Store Hours
                </h2>
                <p className="text-sm text-[var(--text-muted)] mt-1">
                  {BRAND_CONFIG.hours}
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Inquiry Form */}
        <div className="lg:col-span-7">
          <form
            onSubmit={handleSubmit}
            className="p-6 sm:p-8 rounded-2xl bg-[var(--bg-surface)] border border-[var(--border-subtle)] space-y-5"
          >
            <h2 className="font-editorial text-3xl font-semibold">
              Send an Inquiry
            </h2>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs uppercase tracking-[0.18em] mb-1.5">
                  Your Name *
                </label>
                <input
                  type="text"
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  placeholder="Full name"
                  className="w-full px-4 py-3 rounded-xl bg-[var(--bg-primary)] border border-[var(--border-subtle)] text-sm outline-none focus:border-[#C6A46C]"
                />
              </div>
              <div>
                <label className="block text-xs uppercase tracking-[0.18em] mb-1.5">
                  Phone / WhatsApp
                </label>
                <input
                  type="tel"
                  value={form.phone}
                  onChange={(e) => setForm({ ...form, phone: e.target.value })}
                  placeholder="10-digit mobile number"
                  className="w-full px-4 py-3 rounded-xl bg-[var(--bg-primary)] border border-[var(--border-subtle)] text-sm outline-none focus:border-[#C6A46C]"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs uppercase tracking-[0.18em] mb-1.5">
                Subject
              </label>
              <input
                type="text"
                value={form.subject}
                onChange={(e) => setForm({ ...form, subject: e.target.value })}
                placeholder="Wedding Bandhgala / Bulk Formal / Sizing Inquiry"
                className="w-full px-4 py-3 rounded-xl bg-[var(--bg-primary)] border border-[var(--border-subtle)] text-sm outline-none focus:border-[#C6A46C]"
              />
            </div>

            <div>
              <label className="block text-xs uppercase tracking-[0.18em] mb-1.5">
                Message *
              </label>
              <textarea
                rows={4}
                value={form.message}
                onChange={(e) => setForm({ ...form, message: e.target.value })}
                placeholder="How may our stylists assist you?"
                className="w-full px-4 py-3 rounded-xl bg-[var(--bg-primary)] border border-[var(--border-subtle)] text-sm outline-none focus:border-[#C6A46C]"
              />
            </div>

            <button
              type="submit"
              className="px-8 py-4 rounded-full bg-[#111111] text-[#F7F6F2] dark:bg-[#C6A46C] dark:text-[#111111] text-xs uppercase tracking-[0.22em] font-semibold inline-flex items-center gap-2 hover:opacity-90"
            >
              <Send className="w-4 h-4" />
              Send Message
            </button>
          </form>
        </div>
      </div>

      {/* Store Map Embed */}
      <div className="mt-14">
        <StoreLocationMap />
      </div>
    </div>
  );
}
