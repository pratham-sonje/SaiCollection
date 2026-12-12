const SIZE_ORDER = [
  'S', 'M', 'L', 'XL', 'XXL', '3XL', '4XL', '5XL', '6XL',
  '28', '30', '32', '34', '36', '38', '40', '42', '44', '46', '48', '50',
];

function sortSizes(sizes) {
  return [...sizes].sort((a, b) => {
    const ia = SIZE_ORDER.indexOf(a);
    const ib = SIZE_ORDER.indexOf(b);
    if (ia !== -1 && ib !== -1) return ia - ib;
    if (ia !== -1) return -1;
    if (ib !== -1) return 1;
    return String(a).localeCompare(String(b));
  });
}

/**
 * Normalizes products from either MongoDB REST API or local fallback catalog
 * into one consistent shape consumed by all frontend components.
 */
export function normalizeProduct(raw) {
  if (!raw) return null;

  const id = raw._id || raw.id;
  const originalPrice = Number(raw.originalPrice ?? raw.price ?? 0);
  const discountPrice = Number(raw.discountPrice ?? raw.price ?? originalPrice);
  const discountPercentage =
    raw.discountPercentage !== undefined
      ? Number(raw.discountPercentage)
      : originalPrice > discountPrice
      ? Math.round(((originalPrice - discountPrice) / originalPrice) * 100)
      : 0;

  // Normalize images array (supports string URLs or { url, publicId, isMain })
  const rawImages = Array.isArray(raw.images) ? raw.images : [];
  const imageObjects = rawImages.map((img, idx) =>
    typeof img === 'string'
      ? { url: img, publicId: '', isMain: idx === 0 }
      : { url: img.url, publicId: img.publicId || '', isMain: Boolean(img.isMain) }
  );

  // Put main image first for clean display
  const sortedImages = [...imageObjects].sort((a, b) => Number(b.isMain) - Number(a.isMain));
  const imageUrls = sortedImages.map((img) => img.url);

  const categorySlug =
    typeof raw.category === 'object' && raw.category !== null
      ? raw.category.slug
      : raw.categorySlug || raw.category || 'casual-shirts';

  const categoryName =
    (typeof raw.category === 'object' && raw.category !== null && raw.category.name) ||
    raw.categoryName ||
    raw.style ||
    'Menswear';

  const categoryId =
    typeof raw.category === 'object' && raw.category !== null
      ? raw.category._id
      : raw.categoryId || categorySlug;

  return {
    ...raw,
    id,
    productCode: raw.productCode || String(id).slice(0, 8).toUpperCase(),
    categoryId,
    category: categorySlug,
    categorySlug,
    categoryName,
    style: categoryName,
    price: discountPrice,
    discountPrice,
    originalPrice,
    discountPercentage,
    images: imageUrls,
    imageObjects: sortedImages,
    sizes:
      Array.isArray(raw.sizes) && raw.sizes.length
        ? sortSizes(raw.sizes)
        : ['M', 'L', 'XL'],
    colors: Array.isArray(raw.colors) ? raw.colors : [],
    isAvailable: raw.isAvailable !== undefined ? Boolean(raw.isAvailable) : true,
    isActive: raw.isActive !== undefined ? Boolean(raw.isActive) : true,
    isNew: raw.isNewArrival !== undefined ? Boolean(raw.isNewArrival) : Boolean(raw.isNew),
    isNewArrival:
      raw.isNewArrival !== undefined ? Boolean(raw.isNewArrival) : Boolean(raw.isNew),
    isBestSeller: Boolean(raw.isBestSeller),
    isTrending: Boolean(raw.isTrending),
    popularity: Number(raw.popularity || 50),
  };
}

export function normalizeCategory(raw) {
  if (!raw) return null;
  return {
    id: raw._id || raw.id || raw.slug,
    _id: raw._id || raw.id,
    name: raw.name,
    slug: raw.slug || raw.id,
    subtitle: raw.subtitle || '',
    image:
      raw.image && String(raw.image).trim()
        ? String(raw.image).trim()
        : 'images/hero-model.jpg',
    imagePublicId: raw.imagePublicId || '',
    isActive: raw.isActive !== undefined ? Boolean(raw.isActive) : true,
  };
}

export function sortCategoriesAscending(list = []) {
  return [...list].sort((a, b) => {
    if (a?.slug === 'all') return -1;
    if (b?.slug === 'all') return 1;
    return (a?.name || '').localeCompare(b?.name || '', undefined, {
      sensitivity: 'base',
    });
  });
}
