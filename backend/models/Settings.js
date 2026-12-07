import mongoose from 'mongoose';

const settingsSchema = new mongoose.Schema(
  {
    key: {
      type: String,
      default: 'store_settings',
      unique: true,
    },
    brandName: {
      type: String,
      default: 'Sai Collection',
    },
    tagline: {
      type: String,
      default: 'Tailored for Every Moment.',
    },
    whatsappNumber: {
      // Stored strictly as countrycode + digits without spaces or +
      type: String,
      default: '918483057180',
    },
    callNumber: {
      type: String,
      default: '84830057180',
    },
    email: {
      type: String,
      default: 'saicollection2014@gmail.com',
    },
    address: {
      type: String,
      default: 'College Stop, Gilankar Nagar, Malegaon (Nashik), Maharashtra',
    },
    instagramHandle: {
      type: String,
      default: 'saicollection2014',
    },
    announcementText: {
      type: String,
      default: 'NEW SEASON COLLECTION IN-STORE & ONLINE — ORDER DIRECTLY ON WHATSAPP',
    },
  },
  { timestamps: true }
);

export default mongoose.model('Settings', settingsSchema);
