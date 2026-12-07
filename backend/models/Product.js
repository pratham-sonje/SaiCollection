import mongoose from 'mongoose';

const productImageSchema = new mongoose.Schema(
  {
    url: { type: String, required: true },
    publicId: { type: String, default: '' },
    isMain: { type: Boolean, default: false },
  },
  { _id: false }
);

const productColorSchema = new mongoose.Schema(
  {
    name: { type: String, required: true },
    hex: { type: String, default: '#111111' },
  },
  { _id: false }
);

const productSchema = new mongoose.Schema(
  {
    productCode: {
      type: String,
      unique: true,
      index: true,
    },
    name: {
      type: String,
      required: [true, 'Product name is required'],
      trim: true,
    },
    slug: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
    },
    description: {
      type: String,
      required: [true, 'Product description is required'],
      trim: true,
    },
    category: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Category',
      required: false,
      default: null,
    },
    categoryName: {
      type: String,
      default: '',
    },
    originalPrice: {
      type: Number,
      required: [true, 'Original price is required'],
      min: 0,
    },
    discountPrice: {
      type: Number,
      required: [true, 'Discount price is required'],
      min: 0,
    },
    discountPercentage: {
      type: Number,
      default: 0,
      min: 0,
      max: 99,
    },
    sizes: {
      type: [String],
      default: ['M', 'L', 'XL'],
    },
    colors: {
      type: [productColorSchema],
      default: [],
    },
    images: {
      type: [productImageSchema],
      validate: {
        validator: (arr) => Array.isArray(arr) && arr.length > 0,
        message: 'At least one product image is required',
      },
    },
    fabric: {
      type: String,
      default: 'Premium Combed Cotton Blend',
    },
    fit: {
      type: String,
      default: 'Tailored Fit',
    },
    care: {
      type: String,
      default: 'Gentle wash or dry clean.',
    },
    isAvailable: {
      type: Boolean,
      default: true,
    },
    isActive: {
      type: Boolean,
      default: true,
    },
    isNewArrival: {
      type: Boolean,
      default: false,
    },
    isBestSeller: {
      type: Boolean,
      default: false,
    },
    isTrending: {
      type: Boolean,
      default: false,
    },
    popularity: {
      type: Number,
      default: 50,
    },
  },
  { timestamps: true }
);

// Auto-compute discount percentage and code before saving
productSchema.pre('validate', function (next) {
  if (this.originalPrice > 0 && this.discountPrice <= this.originalPrice) {
    this.discountPercentage = Math.round(
      ((this.originalPrice - this.discountPrice) / this.originalPrice) * 100
    );
  } else {
    this.discountPercentage = 0;
  }

  if (!this.productCode) {
    const stamp = Date.now().toString(36).toUpperCase().slice(-3);
    const rand = Math.floor(100 + Math.random() * 900);
    this.productCode = `PROD${stamp}${rand}`;
  }

  if (Array.isArray(this.images) && this.images.length > 0) {
    const hasMain = this.images.some((img) => img.isMain);
    if (!hasMain) {
      this.images[0].isMain = true;
    }
  }

  next();
});

export default mongoose.model('Product', productSchema);
