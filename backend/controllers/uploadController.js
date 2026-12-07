import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { cloudinary, configureCloudinary } from '../config/cloudinary.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const LOCAL_UPLOADS_DIR = path.join(__dirname, '..', 'uploads');

function uploadBufferToCloudinary(buffer) {
  return new Promise((resolve, reject) => {
    const stream = cloudinary.uploader.upload_stream(
      {
        folder: 'sai-collection/products',
        transformation: [{ width: 1400, crop: 'limit', quality: 'auto', fetch_format: 'auto' }],
      },
      (error, result) => {
        if (error) return reject(error);
        resolve(result);
      }
    );
    stream.end(buffer);
  });
}

function saveLocally(req, file) {
  fs.mkdirSync(LOCAL_UPLOADS_DIR, { recursive: true });
  const ext = path.extname(file.originalname || '').toLowerCase() || '.jpg';
  const safeExt = ['.jpg', '.jpeg', '.png', '.webp'].includes(ext) ? ext : '.jpg';
  const filename = `prod-${Date.now()}-${Math.floor(Math.random() * 100000)}${safeExt}`;
  fs.writeFileSync(path.join(LOCAL_UPLOADS_DIR, filename), file.buffer);
  const baseUrl = `${req.protocol}://${req.get('host')}`;
  return {
    url: `${baseUrl}/uploads/${filename}`,
    publicId: '',
    isMain: false,
  };
}

/**
 * Deletes an image from Cloudinary (by publicId) or local backend/uploads/ (by /uploads/ URL).
 */
export async function removeStoredImage(img) {
  if (!img) return;
  try {
    if (img.publicId && configureCloudinary()) {
      await cloudinary.uploader.destroy(img.publicId);
    }
    if (img.url && img.url.includes('/uploads/')) {
      const rawName = img.url.split('/uploads/').pop()?.split('?')[0];
      if (rawName) {
        const safeName = path.basename(rawName);
        const filePath = path.join(LOCAL_UPLOADS_DIR, safeName);
        if (fs.existsSync(filePath)) {
          fs.unlinkSync(filePath);
        }
      }
    }
  } catch (err) {
    console.warn('Image cleanup warning:', err.message);
  }
}

export async function uploadProductImages(req, res) {
  try {
    if (!req.files || req.files.length === 0) {
      return res.status(400).json({ message: 'Please select at least one image to upload.' });
    }

    const hasCloudinary = configureCloudinary();
    const uploaded = [];
    let storageUsed = hasCloudinary ? 'cloudinary' : 'local';

    for (const file of req.files) {
      if (hasCloudinary) {
        try {
          const result = await uploadBufferToCloudinary(file.buffer);
          uploaded.push({
            url: result.secure_url,
            publicId: result.public_id,
            isMain: false,
          });
        } catch (cloudErr) {
          console.warn('Cloudinary upload failed, falling back to local storage:', cloudErr.message);
          storageUsed = 'local';
          uploaded.push(saveLocally(req, file));
        }
      } else {
        uploaded.push(saveLocally(req, file));
      }
    }

    res.status(201).json({
      images: uploaded,
      storage: storageUsed,
    });
  } catch (err) {
    console.error('Upload error:', err);
    res.status(500).json({ message: err.message || 'Image upload failed. Please try again.' });
  }
}

export async function deleteUploadedImage(req, res) {
  try {
    const { url, publicId } = req.body || {};
    if (!url && !publicId) {
      return res.status(400).json({ message: 'Image url or publicId is required.' });
    }
    await removeStoredImage({ url, publicId });
    res.json({ message: 'Image deleted from storage.' });
  } catch (err) {
    res.status(500).json({ message: 'Failed to delete uploaded image.' });
  }
}
