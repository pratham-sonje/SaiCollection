/**
 * Configurable Brand Identity & Store Information
 * Update `brandName` or any store metadata here to rebrand across the entire site.
 */
export const BRAND_CONFIG = {
  brandName: "Sai Collection",
  brandShort: "SC",
  tagline: "DRESS BEYOND ORDINARY.",
  subTagline: "Contemporary Men’s Atelier & Fine Tailoring",
  established: "2014",
  currencySymbol: "₹",
  currencyCode: "INR",
  freeShippingThreshold: 2999,
  standardShippingFee: 149,
  address: "College Stop, Gilankar Nagar, Malegaon (Nashik), Maharashtra",
  shortAddress: "Gilankar Nagar, Malegaon (Nashik)",
  mapQuery:
    "Sai Collection, College Stop, Gilankar Nagar, Malegaon, Nashik, Maharashtra",
  googleMapsUrl:
    "https://www.google.com/maps/search/?api=1&query=College+Stop,+Gilankar+Nagar,+Malegaon,+Nashik,+Maharashtra",
  hours: "Mon – Sun: 10:30 AM – 9:30 PM",
  email: "atelier@saicollection.in",
  instagramHandle: "saicollection2014",
  instagramUrl: "https://instagram.com/saicollection2014",
  whatsappNumber: "8483057180",
  whatsappUrl: "https://wa.me/918483057180",
  callNumber: "84830057180",
  callHref: "tel:+9184830057180",
  announcements: [
    "AUTUMN / WINTER ’26 ATELIER EDIT — COMPLIMENTARY EXPRESS DELIVERY ABOVE ₹2,999",
    "NEW FESTIVE & ETHNIC COUTURE NOW IN-STORE AT GILANKAR NAGAR, MALEGAON",
    "BESPOKE STYLING ASSISTANCE VIA WHATSAPP +91 84830 57180",
  ],
};

export function formatPrice(amount) {
  return `${BRAND_CONFIG.currencySymbol}${Number(amount).toLocaleString("en-IN")}`;
}
