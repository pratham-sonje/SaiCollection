import Settings from '../models/Settings.js';
import { syncLocalCatalog } from '../utils/syncCatalogSnapshot.js';

export async function getPublicSettings(req, res) {
  try {
    let settings = await Settings.findOne({ key: 'store_settings' });
    if (!settings) {
      settings = await Settings.create({ key: 'store_settings' });
    }
    res.json({ settings });
  } catch (err) {
    res.status(500).json({ message: 'Failed to load store settings.' });
  }
}

export async function updateSettings(req, res) {
  try {
    let settings = await Settings.findOne({ key: 'store_settings' });
    if (!settings) {
      settings = new Settings({ key: 'store_settings' });
    }

    const fields = [
      'brandName',
      'tagline',
      'callNumber',
      'email',
      'address',
      'instagramHandle',
      'announcementText',
    ];

    for (const f of fields) {
      if (req.body[f] !== undefined) {
        settings[f] = String(req.body[f]).trim();
      }
    }

    if (req.body.whatsappNumber !== undefined) {
      // Strip spaces, dashes, + signs cleanly
      const digitsOnly = String(req.body.whatsappNumber).replace(/\D/g, '');
      if (digitsOnly.length < 10) {
        return res.status(400).json({
          message: 'WhatsApp number must include country code + 10 digits (e.g. 918483057180).',
        });
      }
      settings.whatsappNumber = digitsOnly;
    }

    await settings.save();
    await syncLocalCatalog();
    res.json({ settings });
  } catch (err) {
    res.status(500).json({ message: 'Failed to save store settings.' });
  }
}
