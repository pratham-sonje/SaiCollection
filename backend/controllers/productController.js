import Category from '../models/Category.js';
import Product from '../models/Product.js';
import { removeStoredImage } from './uploadController.js';
import { syncLocalCatalog } from '../utils/syncCatalogSnapshot.js';

function toSlug(name) {
  return (
    name
      .toLowerCase()
      .trim()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-|-$/g, '') +
    '-' +
    Math.floor(100 + Math.random() * 900)
  );
}

// Public: Only active products (and optionally filter by availability, category, size, color, price, discount, new arrivals)
export async function getPublicProducts(req, res) {
  try {
    const {
      category,
      minPrice,
      maxPrice,
      size,
      color,
      available,
      newArrivals,
      discounted,
      search,
      sort = 'newest',
    } = req.query;

    const filter = { isActive: true };

    if (available === 'true') {
      filter.isAvailable = true;
    }

    if (category && category !== 'all') {
      if (category === 'new-arrivals') {
        filter.isNewArrival = true;
      } else {
        const catDoc = await Category.findOne({ slug: category });
        if (catDoc) {
          filter.category = catDoc._id;
        } else if (/^[0-9a-fA-F]{24}$/.test(category)) {
          filter.category = category;
        }
      }
    }

    if (newArrivals === 'true') {
      filter.isNewArrival = true;
    }

    if (discounted === 'true') {
      filter.discountPercentage = { $gt: 0 };
    }

    if (size && size !== 'All') {
      filter.sizes = size;
    }

    if (color && color !== 'All') {
      filter['colors.name'] = color;
    }

    if (minPrice || maxPrice) {
      filter.discountPrice = {};
      if (minPrice) filter.discountPrice.$gte = Number(minPrice);
      if (maxPrice) filter.discountPrice.$lte = Number(maxPrice);
    }

    if (search && search.trim()) {
      const regex = new RegExp(search.trim(), 'i');
      filter.$or = [
        { name: regex },
        { description: regex },
        { categoryName: regex },
        { productCode: regex },
      ];
    }

    let sortObj = { createdAt: -1 };
    if (sort === 'price-asc') sortObj = { discountPrice: 1 };
    else if (sort === 'price-desc') sortObj = { discountPrice: -1 };
    else if (sort === 'popularity') sortObj = { popularity: -1, createdAt: -1 };

    const products = await Product.find(filter)
      .populate('category', 'name slug')
      .sort(sortObj);

    res.json({ products });
  } catch (err) {
    console.error('getPublicProducts error:', err);
    res.status(500).json({ message: 'Failed to fetch products.' });
  }
}

export async function getPublicProductById(req, res) {
  try {
    const { id } = req.params;
    const query = /^[0-9a-fA-F]{24}$/.test(id)
      ? { _id: id, isActive: true }
      : { $or: [{ slug: id }, { productCode: id }], isActive: true };

    const product = await Product.findOne(query).populate('category', 'name slug');
    if (!product) {
      return res.status(404).json({ message: 'Product not found.' });
    }

    res.json({ product });
  } catch (err) {
    res.status(500).json({ message: 'Failed to load product.' });
  }
}

// Admin: Get all products (active + inactive) + dashboard summary stats
export async function getAdminDashboardData(req, res) {
  try {
    const [products, totalCategories] = await Promise.all([
      Product.find().populate('category', 'name slug').sort({ updatedAt: -1 }),
      Category.countDocuments(),
    ]);

    const stats = {
      totalProducts: products.length,
      availableProducts: products.filter((p) => p.isAvailable).length,
      outOfStockProducts: products.filter((p) => !p.isAvailable).length,
      activeProducts: products.filter((p) => p.isActive).length,
      inactiveProducts: products.filter((p) => !p.isActive).length,
      totalCategories,
    };

    res.json({ stats, products });
  } catch (err) {
    res.status(500).json({ message: 'Failed to load admin dashboard data.' });
  }
}

export async function createProduct(req, res) {
  try {
    const {
      name,
      description,
      category,
      originalPrice,
      discountPrice,
      sizes,
      colors,
      images,
      fabric,
      fit,
      care,
      isAvailable = true,
      isActive = true,
      isNewArrival = true,
      isBestSeller = false,
      isTrending = false,
    } = req.body;

    if (!name || !category || originalPrice === undefined || !images?.length) {
      return res.status(400).json({
        message: 'Name, category, original price, and at least one image are required.',
      });
    }

    const catDoc = await Category.findById(category);
    if (!catDoc) {
      return res.status(400).json({ message: 'Selected category does not exist.' });
    }

    const parsedOriginal = Number(originalPrice);
    const parsedDiscount =
      discountPrice !== undefined && discountPrice !== ''
        ? Number(discountPrice)
        : parsedOriginal;

    if (parsedDiscount > parsedOriginal) {
      return res.status(400).json({
        message: 'Discount price cannot be greater than original price.',
      });
    }

    const product = await Product.create({
      name: name.trim(),
      slug: toSlug(name),
      description: description?.trim() || `${name.trim()} crafted for everyday distinction.`,
      category: catDoc._id,
      categoryName: catDoc.name,
      originalPrice: parsedOriginal,
      discountPrice: parsedDiscount,
      sizes: Array.isArray(sizes) && sizes.length ? sizes : ['M', 'L', 'XL'],
      colors: Array.isArray(colors) ? colors : [],
      images,
      fabric: fabric || '100% Combed Cotton',
      fit: fit || 'Tailored Fit',
      care: care || 'Gentle wash or dry clean.',
      isAvailable: Boolean(isAvailable),
      isActive: Boolean(isActive),
      isNewArrival: Boolean(isNewArrival),
      isBestSeller: Boolean(isBestSeller),
      isTrending: Boolean(isTrending),
    });

    const populated = await product.populate('category', 'name slug');
    await syncLocalCatalog();
    res.status(201).json({ product: populated });
  } catch (err) {
    console.error('createProduct error:', err);
    res.status(500).json({ message: err.message || 'Failed to create product.' });
  }
}

export async function updateProduct(req, res) {
  try {
    const { id } = req.params;
    const product = await Product.findById(id);
    if (!product) {
      return res.status(404).json({ message: 'Product not found.' });
    }

    const updatable = [
      'name',
      'description',
      'originalPrice',
      'discountPrice',
      'sizes',
      'colors',
      'images',
      'fabric',
      'fit',
      'care',
      'isAvailable',
      'isActive',
      'isNewArrival',
      'isBestSeller',
      'isTrending',
    ];

    const previousImages = [...(product.images || [])];

    for (const field of updatable) {
      if (req.body[field] !== undefined) {
        product[field] = req.body[field];
      }
    }

    if (req.body.category) {
      const catDoc = await Category.findById(req.body.category);
      if (!catDoc) {
        return res.status(400).json({ message: 'Invalid category ID.' });
      }
      product.category = catDoc._id;
      product.categoryName = catDoc.name;
    }

    if (product.discountPrice > product.originalPrice) {
      return res.status(400).json({
        message: 'Discount price cannot exceed original price.',
      });
    }

    await product.save();

    // Clean up any images removed during edit
    if (Array.isArray(req.body.images)) {
      const keptUrls = new Set(req.body.images.map((i) => i.url));
      const removed = previousImages.filter((img) => !keptUrls.has(img.url));
      await Promise.all(removed.map(removeStoredImage));
    }

    const populated = await product.populate('category', 'name slug');
    await syncLocalCatalog();
    res.json({ product: populated });
  } catch (err) {
    res.status(500).json({ message: err.message || 'Failed to update product.' });
  }
}

export async function deleteProduct(req, res) {
  try {
    const { id } = req.params;
    const deleted = await Product.findByIdAndDelete(id);
    if (!deleted) {
      return res.status(404).json({ message: 'Product not found.' });
    }
    await Promise.all((deleted.images || []).map(removeStoredImage));
    await syncLocalCatalog();
    res.json({ message: 'Product and its images deleted permanently.' });
  } catch (err) {
    res.status(500).json({ message: 'Failed to delete product.' });
  }
}
