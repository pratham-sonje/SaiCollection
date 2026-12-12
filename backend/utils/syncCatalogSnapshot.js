import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import Category from '../models/Category.js';
import Product from '../models/Product.js';
import Settings from '../models/Settings.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const BACKEND_ROOT = path.resolve(__dirname, '..');
const REPO_ROOT = path.resolve(BACKEND_ROOT, '..');
const LOCAL_UPLOADS_DIR = path.join(BACKEND_ROOT, 'uploads');
const CATALOG_IMAGES_ROOT = path.join(REPO_ROOT, 'public', 'images', 'catalog');
const SNAPSHOT_FILE = path.join(REPO_ROOT, 'src', 'data', 'catalogSnapshot.json');
const DEFAULT_CATEGORY_IMAGE = 'images/hero-model.jpg';

let syncQueue = Promise.resolve();

function sanitizeDirName(raw = '') {
  const cleaned = String(raw)
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9-_]+/g, '-')
    .replace(/^-+|-+$/g, '');
  return cleaned || 'general';
}

function findExistingCatalogImage(fileName) {
  if (!fileName || !fs.existsSync(CATALOG_IMAGES_ROOT)) return null;
  const entries = fs.readdirSync(CATALOG_IMAGES_ROOT, { withFileTypes: true });
  for (const entry of entries) {
    if (!entry.isDirectory()) continue;
    const candidate = path.join(CATALOG_IMAGES_ROOT, entry.name, fileName);
    if (fs.existsSync(candidate)) {
      return candidate;
    }
  }
  return null;
}

function resolveUploadSource(rawUrl) {
  if (!rawUrl || typeof rawUrl !== 'string') return null;

  if (rawUrl.includes('/uploads/')) {
    const rawName = rawUrl.split('/uploads/').pop()?.split('?')[0];
    if (rawName) {
      const safeName = path.basename(rawName);
      const fromUploads = path.join(LOCAL_UPLOADS_DIR, safeName);
      if (fs.existsSync(fromUploads)) {
        return { sourcePath: fromUploads, fileName: safeName };
      }
      const fromCatalog = findExistingCatalogImage(safeName);
      if (fromCatalog) {
        return { sourcePath: fromCatalog, fileName: safeName };
      }
    }
  }

  if (rawUrl.startsWith('images/catalog/')) {
    const safeName = path.basename(rawUrl);
    const fromRepo = path.join(REPO_ROOT, 'public', rawUrl);
    if (fs.existsSync(fromRepo)) {
      return { sourcePath: fromRepo, fileName: safeName };
    }
    const fromCatalog = findExistingCatalogImage(safeName);
    if (fromCatalog) {
      return { sourcePath: fromCatalog, fileName: safeName };
    }
  }

  return null;
}

function mirrorImageToCategoryDir(rawUrl, dirName, keptFilesByDir, fallback = DEFAULT_CATEGORY_IMAGE) {
  if (!rawUrl || typeof rawUrl !== 'string' || !rawUrl.trim()) {
    return fallback;
  }

  const trimmed = rawUrl.trim();
  const uploadInfo = resolveUploadSource(trimmed);

  if (uploadInfo) {
    const targetDir = path.join(CATALOG_IMAGES_ROOT, dirName);
    fs.mkdirSync(targetDir, { recursive: true });
    const targetPath = path.join(targetDir, uploadInfo.fileName);

    if (path.resolve(uploadInfo.sourcePath) !== path.resolve(targetPath)) {
      fs.copyFileSync(uploadInfo.sourcePath, targetPath);
    }

    if (!keptFilesByDir.has(dirName)) {
      keptFilesByDir.set(dirName, new Set());
    }
    keptFilesByDir.get(dirName).add(uploadInfo.fileName);
    return `images/catalog/${dirName}/${uploadInfo.fileName}`;
  }

  if (trimmed.startsWith('http://') || trimmed.startsWith('https://')) {
    // External URL (e.g. Cloudinary) or unreachable local URL
    if (trimmed.includes('/uploads/')) {
      return fallback;
    }
    return trimmed;
  }

  return trimmed;
}

async function performSync() {
  if (process.env.DISABLE_LOCAL_SNAPSHOT === 'true') {
    return null;
  }

  const [rawCategories, rawProducts, rawSettings] = await Promise.all([
    Category.find({ isActive: true }).lean(),
    Product.find({ isActive: true })
      .populate('category', 'name slug')
      .sort({ createdAt: -1 })
      .lean(),
    Settings.findOne({ key: 'store_settings' }).lean(),
  ]);

  const sortedCategories = [...rawCategories].sort((a, b) =>
    (a.name || '').localeCompare(b.name || '', undefined, { sensitivity: 'base' })
  );

  fs.mkdirSync(CATALOG_IMAGES_ROOT, { recursive: true });
  const activeDirs = new Set();
  const keptFilesByDir = new Map();

  const categories = sortedCategories.map((cat) => {
    const dirName = sanitizeDirName(cat.slug || cat.name || String(cat._id));
    activeDirs.add(dirName);
    fs.mkdirSync(path.join(CATALOG_IMAGES_ROOT, dirName), { recursive: true });

    const syncedImage = mirrorImageToCategoryDir(
      cat.image,
      dirName,
      keptFilesByDir,
      DEFAULT_CATEGORY_IMAGE
    );

    return {
      _id: String(cat._id),
      name: cat.name,
      slug: cat.slug,
      subtitle: cat.subtitle || '',
      image: syncedImage,
      isActive: Boolean(cat.isActive),
    };
  });

  const products = rawProducts.map((prod) => {
    const catSlug = sanitizeDirName(prod.category?.slug || 'uncategorized');
    activeDirs.add(catSlug);
    fs.mkdirSync(path.join(CATALOG_IMAGES_ROOT, catSlug), { recursive: true });

    const rawImages = Array.isArray(prod.images) ? prod.images : [];
    const syncedImages = rawImages
      .map((img, idx) => {
        const rawUrl = typeof img === 'string' ? img : img?.url;
        const mirroredUrl = mirrorImageToCategoryDir(rawUrl, catSlug, keptFilesByDir, '');
        if (!mirroredUrl) return null;
        return {
          url: mirroredUrl,
          publicId: typeof img === 'object' ? img?.publicId || '' : '',
          isMain: typeof img === 'object' ? Boolean(img?.isMain) : idx === 0,
        };
      })
      .filter(Boolean);

    if (syncedImages.length === 0) {
      syncedImages.push({ url: DEFAULT_CATEGORY_IMAGE, publicId: '', isMain: true });
    }

    return {
      _id: String(prod._id),
      productCode: prod.productCode || '',
      name: prod.name,
      slug: prod.slug,
      description: prod.description || '',
      category: prod.category
        ? {
            _id: String(prod.category._id),
            name: prod.category.name,
            slug: prod.category.slug,
          }
        : null,
      categoryName: prod.categoryName || prod.category?.name || 'Menswear',
      originalPrice: Number(prod.originalPrice ?? 0),
      discountPrice: Number(prod.discountPrice ?? prod.originalPrice ?? 0),
      discountPercentage: Number(prod.discountPercentage ?? 0),
      sizes: Array.isArray(prod.sizes) ? prod.sizes : ['M', 'L', 'XL'],
      colors: Array.isArray(prod.colors) ? prod.colors : [],
      images: syncedImages,
      fabric: prod.fabric || 'Premium Combed Cotton Blend',
      fit: prod.fit || 'Tailored Fit',
      care: prod.care || 'Gentle wash or dry clean.',
      isAvailable: prod.isAvailable !== undefined ? Boolean(prod.isAvailable) : true,
      isActive: Boolean(prod.isActive),
      isNewArrival: Boolean(prod.isNewArrival),
      isBestSeller: Boolean(prod.isBestSeller),
      isTrending: Boolean(prod.isTrending),
      popularity: Number(prod.popularity ?? 50),
    };
  });

  // Clean up deleted category folders and stale image files
  const existingEntries = fs.readdirSync(CATALOG_IMAGES_ROOT, { withFileTypes: true });
  for (const entry of existingEntries) {
    if (!entry.isDirectory()) continue;
    const dirPath = path.join(CATALOG_IMAGES_ROOT, entry.name);

    if (!activeDirs.has(entry.name)) {
      fs.rmSync(dirPath, { recursive: true, force: true });
      continue;
    }

    const kept = keptFilesByDir.get(entry.name) || new Set();
    const files = fs.readdirSync(dirPath, { withFileTypes: true });
    for (const fileEntry of files) {
      if (!fileEntry.isFile()) continue;
      if (fileEntry.name === '.gitkeep') continue;
      if (!kept.has(fileEntry.name)) {
        fs.unlinkSync(path.join(dirPath, fileEntry.name));
      }
    }

    const gitkeepPath = path.join(dirPath, '.gitkeep');
    if (kept.size === 0) {
      if (!fs.existsSync(gitkeepPath)) {
        fs.writeFileSync(gitkeepPath, '');
      }
    } else if (fs.existsSync(gitkeepPath)) {
      fs.unlinkSync(gitkeepPath);
    }
  }

  const settings = rawSettings
    ? {
        brandName: rawSettings.brandName,
        tagline: rawSettings.tagline,
        whatsappNumber: rawSettings.whatsappNumber,
        callNumber: rawSettings.callNumber,
        email: rawSettings.email,
        address: rawSettings.address,
        instagramHandle: rawSettings.instagramHandle,
        announcementText: rawSettings.announcementText,
      }
    : null;

  const snapshot = {
    syncedAt: new Date().toISOString(),
    categories,
    products,
    settings,
  };

  fs.mkdirSync(path.dirname(SNAPSHOT_FILE), { recursive: true });
  fs.writeFileSync(SNAPSHOT_FILE, `${JSON.stringify(snapshot, null, 2)}\n`, 'utf8');
  return snapshot;
}

/**
 * Serialized sync so rapid CRUD requests never collide when writing local folders & snapshot JSON.
 */
export function syncLocalCatalog() {
  const run = syncQueue.then(() => performSync());
  syncQueue = run.catch((err) => {
    console.warn('Local catalog sync warning:', err.message);
  });
  return run;
}
