import { Clock, ExternalLink, MapPin, MessageCircle, Navigation, Phone } from 'lucide-react';
import { BRAND_CONFIG } from '../config/brand';
import { useStore } from '../context/StoreContext';
import { buildGeneralWhatsAppUrl } from '../utils/whatsapp';

export default function StoreLocationMap() {
  const { storeSettings } = useStore();

  const addressText = storeSettings.address || BRAND_CONFIG.address;
  const mapQuery = encodeURIComponent(
    `${storeSettings.brandName || BRAND_CONFIG.brandName}, ${addressText}`
  );
  const embedSrc =
    storeSettings.mapEmbedUrl ||
    `https://maps.google.com/maps?q=${mapQuery}&t=&z=16&ie=UTF8&iwloc=&output=embed`;
  const directionsUrl =
    storeSettings.googleMapsUrl ||
    `https://www.google.com/maps/search/?api=1&query=${mapQuery}`;

  return (
    <section className="py-6 sm:py-16 border-t border-[var(--border-subtle)] bg-[var(--bg-secondary)]/45">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="rounded-2xl bg-[var(--bg-surface)] border border-[var(--border-subtle)] overflow-hidden grid grid-cols-1 lg:grid-cols-12 shadow-xs">
          {/* Store Address & Contact Column */}
          <div className="lg:col-span-5 p-5 sm:p-8 lg:p-10 flex flex-col justify-between gap-5 sm:gap-6">
            <div className="space-y-4">
              <p className="text-[11px] uppercase tracking-[0.22em] text-[#C6A46C] font-semibold">
                Visit Our Store
              </p>
              <h2 className="font-editorial text-3xl sm:text-4xl font-semibold leading-tight">
                {storeSettings.brandName} Showroom
              </h2>
              <p className="text-sm text-[var(--text-muted)] leading-relaxed">
                Drop by our flagship menswear store for personal styling, sizing assistance, and
                our full collection of formal, casual, blazer, and festive wear.
              </p>

              <div className="space-y-3 pt-2 text-sm">
                <div className="flex items-start gap-3">
                  <MapPin className="w-4 h-4 text-[#C6A46C] shrink-0 mt-1" />
                  <div>
                    <p className="font-medium">Address</p>
                    <p className="text-[var(--text-muted)] text-xs sm:text-sm mt-0.5">
                      {addressText}
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <Clock className="w-4 h-4 text-[#C6A46C] shrink-0 mt-1" />
                  <div>
                    <p className="font-medium">Opening Hours</p>
                    <p className="text-[var(--text-muted)] text-xs sm:text-sm mt-0.5">
                      {BRAND_CONFIG.hours}
                    </p>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-4 pt-1 text-xs sm:text-sm">
                  <a
                    href={`tel:+91${storeSettings.callNumber}`}
                    className="inline-flex items-center gap-1.5 font-medium hover:text-[#C6A46C] transition-colors"
                  >
                    <Phone className="w-3.5 h-3.5 text-[#C6A46C]" />
                    +91 {storeSettings.callNumber}
                  </a>
                  <a
                    href={buildGeneralWhatsAppUrl({
                      whatsappNumber: storeSettings.whatsappNumber,
                      brandName: storeSettings.brandName,
                    })}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1.5 font-medium text-emerald-600 dark:text-emerald-400 hover:underline"
                  >
                    <MessageCircle className="w-3.5 h-3.5" />
                    WhatsApp
                  </a>
                </div>
              </div>
            </div>

            <a
              href={directionsUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="w-full sm:w-auto px-6 py-3.5 rounded-xl bg-[#111111] text-[#F7F6F2] dark:bg-[#C6A46C] dark:text-[#111111] text-xs uppercase tracking-[0.18em] font-semibold inline-flex items-center justify-center gap-2 hover:opacity-90 transition-opacity"
            >
              <Navigation className="w-4 h-4" />
              Get Directions on Google Maps
              <ExternalLink className="w-3.5 h-3.5" />
            </a>
          </div>

          {/* Interactive Google Map Embed */}
          <div className="lg:col-span-7 min-h-[300px] sm:min-h-[360px] lg:min-h-[420px] bg-[var(--bg-secondary)] border-t lg:border-t-0 lg:border-l border-[var(--border-subtle)]">
            <iframe
              title={`${storeSettings.brandName} Location Map`}
              src={embedSrc}
              className="w-full h-full min-h-[300px] sm:min-h-[360px] lg:min-h-[420px] border-0"
              loading="lazy"
              referrerPolicy="no-referrer-when-downgrade"
              allowFullScreen
            />
          </div>
        </div>
      </div>
    </section>
  );
}
