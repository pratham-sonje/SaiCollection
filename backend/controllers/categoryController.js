import Category from '../models/Category.js';
import Product from '../models/Product.js';

function toSlug(name) {
  return name
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');
}

export async function getPublicCategories(req, res) {
  try {
    const categories = await Category.find({ isActive: true }).sort({
      sortOrder: 1,
      createdAt: 1,
    });
    res.json({ categories });
  } catch (err) {
    res.status(500).json({ message: 'Failed to load categories.' });
  }
}

export async function getAdminCategories(req, res) {
  try {
    const categories = await Category.find().sort({ sortOrder: 1, createdAt: 1 });
    const counts = await Product.aggregate([
      { $group: { _id: '$category', count: { $sum: 1 } } },
    ]);
    const countMap = {};
    counts.forEach((c) => {
      if (c._id) countMap[String(c._id)] = c.count;
    });

    const enriched = categories.map((cat) => ({
      ...cat.toObject(),
      productCount: countMap[String(cat._id)] || 0,
    }));

    res.json({ categories: enriched });
  } catch (err) {
    res.status(500).json({ message: 'Failed to load categories.' });
  }
}

export async function createCategory(req, res) {
  try {
    const { name, subtitle = '', image = 'images/hero-model.jpg', sortOrder = 0 } = req.body;
    if (!name || !name.trim()) {
      return res.status(400).json({ message: 'Category name is required.' });
    }

    const slug = toSlug(name);
    const exists = await Category.findOne({ $or: [{ slug }, { name: name.trim() }] });
    if (exists) {
      return res.status(409).json({ message: 'A category with this name already exists.' });
    }

    const category = await Category.create({
      name: name.trim(),
      slug,
      subtitle: subtitle.trim(),
      image,
      sortOrder: Number(sortOrder) || 0,
    });

    res.status(201).json({ category });
  } catch (err) {
    res.status(500).json({ message: 'Failed to create category.' });
  }
}

export async function updateCategory(req, res) {
  try {
    const { id } = req.params;
    const { name, subtitle, image, sortOrder, isActive } = req.body;

    const category = await Category.findById(id);
    if (!category) {
      return res.status(404).json({ message: 'Category not found.' });
    }

    if (name && name.trim()) {
      category.name = name.trim();
      category.slug = toSlug(name);
    }
    if (subtitle !== undefined) category.subtitle = subtitle.trim();
    if (image !== undefined) category.image = image;
    if (sortOrder !== undefined) category.sortOrder = Number(sortOrder);
    if (isActive !== undefined) category.isActive = Boolean(isActive);

    await category.save();

    await Product.updateMany(
      { category: category._id },
      { $set: { categoryName: category.name } }
    );

    res.json({ category });
  } catch (err) {
    res.status(500).json({ message: 'Failed to update category.' });
  }
}

export async function deleteCategory(req, res) {
  try {
    const { id } = req.params;
    const force = req.query.force === 'true';
    const category = await Category.findById(id);
    if (!category) {
      return res.status(404).json({ message: 'Category not found.' });
    }

    const linkedCount = await Product.countDocuments({ category: id });
    if (linkedCount > 0 && !force) {
      return res.status(409).json({
        code: 'CATEGORY_HAS_PRODUCTS',
        linkedCount,
        message: `This category has ${linkedCount} product(s). Confirm force delete to unassign them and remove the category.`,
      });
    }

    if (linkedCount > 0 && force) {
      await Product.updateMany(
        { category: id },
        { $set: { category: null, categoryName: 'Uncategorized', isActive: false } }
      );
    }

    await Category.findByIdAndDelete(id);
    res.json({
      message:
        linkedCount > 0
          ? `Category deleted and ${linkedCount} product(s) moved to Uncategorized (Hidden).`
          : 'Category deleted successfully.',
    });
  } catch (err) {
    res.status(500).json({ message: 'Failed to delete category.' });
  }
}
