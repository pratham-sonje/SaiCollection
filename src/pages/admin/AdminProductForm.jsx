import { useEffect, useRef, useState } from 'react';
import { ImagePlus, Star, Trash2, UploadCloud, X } from 'lucide-react';
import { apiRequest, uploadProductImages } from '../../services/api';
import { assetUrl } from '../../utils/assetUrl';

const SHIRT_SIZES = ['S', 'M', 'L', 'XL', 'XXL', '3XL', '4XL', '5XL', '6XL'];
const PANT_SIZES = ['28', '30', '32', '34', '36', '38', '40', '42', '44', '46', '48', '50'];

function detectSizePattern(categoryName = '') {
  if (/pant|trouser|jean|denim|chino|bottom|lower|short|track/i.test(categoryName)) {
    return 'pant';
  }
  return 'shirt';
}

function isAllowedImageFile(file) {
  const validTypes = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp'];
  if (validTypes.includes(file.type)) return true;
  return /\.(jpe?g|png|webp)$/i.test(file.name || '');
}

/**
 * Simple client-side image compression before uploading.
 */
function compressImageFile(file) {
  return new Promise((resolve) => {
    if (!isAllowedImageFile(file) || file.size < 450 * 1024) {
      return resolve(file);
    }
    const img = new Image();
    const url = URL.createObjectURL(file);
    img.onload = () => {
      const maxDim = 1400;
      let { width, height } = img;
      if (width > maxDim || height > maxDim) {
        const ratio = Math.min(maxDim / width, maxDim / height);
        width = Math.round(width * ratio);
        height = Math.round(height * ratio);
      }
      const canvas = document.createElement('canvas');
      canvas.width = width;
      canvas.height = height;
      const ctx = canvas.getContext('2d');
      ctx.drawImage(img, 0, 0, width, height);
      canvas.toBlob(
        (blob) => {
          URL.revokeObjectURL(url);
          if (!blob) return resolve(file);
          const jpgName = (file.name || 'image').replace(/\.[^.]+$/, '') + '.jpg';
          resolve(new File([blob], jpgName, { type: 'image/jpeg' }));
        },
        'image/jpeg',
        0.86
      );
    };
    img.onerror = () => {
      URL.revokeObjectURL(url);
      resolve(file);
    };
    img.src = url;
  });
}

export default function AdminProductForm({
  categories,
  editingProduct,
  onSaved,
  onCancel,
  showToast,
}) {
  const [name, setName] = useState('');
  const [categoryId, setCategoryId] = useState('');
  const [sizePattern, setSizePattern] = useState('shirt'); // 'shirt' (S-6XL) | 'pant' (28-50)
  const [originalPrice, setOriginalPrice] = useState('');
  const [discountPrice, setDiscountPrice] = useState('');
  const [sizes, setSizes] = useState(['S', 'M', 'L', 'XL', 'XXL']);
  const [description, setDescription] = useState('');
  const [isAvailable, setIsAvailable] = useState(true);
  const [isActive, setIsActive] = useState(true);
  const [isNewArrival, setIsNewArrival] = useState(true);
  const [images, setImages] = useState([]); // { url, publicId, isMain }

  const [uploadProgress, setUploadProgress] = useState(0);
  const [uploading, setUploading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const sessionUploadedRef = useRef(new Set());

  // Initialize form ONLY when editingProduct changes (never reset on categories refresh)
  useEffect(() => {
    if (editingProduct) {
      const catId =
        editingProduct.category?._id ||
        editingProduct.categoryId ||
        categories[0]?._id ||
        '';
      const catName =
        editingProduct.category?.name ||
        categories.find((c) => c._id === catId)?.name ||
        '';
      const hasNumericSizes = (editingProduct.sizes || []).some((s) => /^\d+$/.test(s));
      const detected = hasNumericSizes ? 'pant' : detectSizePattern(catName);

      setName(editingProduct.name || '');
      setCategoryId(catId);
      setSizePattern(detected);
      setOriginalPrice(String(editingProduct.originalPrice || ''));
      setDiscountPrice(String(editingProduct.discountPrice || ''));
      setSizes(
        editingProduct.sizes?.length
          ? editingProduct.sizes
          : detected === 'pant'
          ? ['30', '32', '34', '36']
          : ['S', 'M', 'L', 'XL']
      );
      setDescription(editingProduct.description || '');
      setIsAvailable(editingProduct.isAvailable !== false);
      setIsActive(editingProduct.isActive !== false);
      setIsNewArrival(Boolean(editingProduct.isNewArrival));
      setImages(
        Array.isArray(editingProduct.imageObjects) && editingProduct.imageObjects.length
          ? editingProduct.imageObjects
          : (editingProduct.images || []).map((u, i) => ({
              url: u,
              publicId: '',
              isMain: i === 0,
            }))
      );
    } else {
      const firstCat = categories[0];
      const detected = detectSizePattern(firstCat?.name || '');
      setName('');
      setCategoryId(firstCat?._id || '');
      setSizePattern(detected);
      setOriginalPrice('');
      setDiscountPrice('');
      setSizes(
        detected === 'pant' ? ['28', '30', '32', '34', '36', '38'] : ['S', 'M', 'L', 'XL', 'XXL']
      );
      setDescription('');
      setIsAvailable(true);
      setIsActive(true);
      setIsNewArrival(true);
      setImages([]);
    }
    setErrorMsg('');
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [editingProduct]);

  // If categories finish loading after mount and no category is selected yet, select the first one cleanly
  useEffect(() => {
    if (!editingProduct && !categoryId && categories.length > 0) {
      const firstCat = categories[0];
      const detected = detectSizePattern(firstCat.name || '');
      setCategoryId(firstCat._id);
      setSizePattern(detected);
      setSizes(
        detected === 'pant' ? ['28', '30', '32', '34', '36', '38'] : ['S', 'M', 'L', 'XL', 'XXL']
      );
    }
  }, [categories, categoryId, editingProduct]);

  const handleCategoryChange = (newCatId) => {
    setCategoryId(newCatId);
    const catObj = categories.find((c) => c._id === newCatId);
    const nextPattern = detectSizePattern(catObj?.name || '');
    if (nextPattern !== sizePattern) {
      setSizePattern(nextPattern);
      setSizes(
        nextPattern === 'pant'
          ? ['28', '30', '32', '34', '36', '38']
          : ['S', 'M', 'L', 'XL', 'XXL']
      );
    }
  };

  const handlePatternSwitch = (pattern) => {
    setSizePattern(pattern);
    setSizes(
      pattern === 'pant'
        ? ['28', '30', '32', '34', '36', '38']
        : ['S', 'M', 'L', 'XL', 'XXL']
    );
  };

  const activeSizeOptions = sizePattern === 'pant' ? PANT_SIZES : SHIRT_SIZES;

  const discountPreview = (() => {
    const orig = Number(originalPrice);
    const disc = Number(discountPrice || originalPrice);
    if (orig > 0 && disc > 0 && disc <= orig) {
      return Math.round(((orig - disc) / orig) * 100);
    }
    return 0;
  })();

  const toggleSize = (sz) => {
    setSizes((prev) => {
      const next = prev.includes(sz) ? prev.filter((item) => item !== sz) : [...prev, sz];
      return activeSizeOptions.filter((opt) => next.includes(opt));
    });
  };

  const handleImageSelect = async (e) => {
    const files = Array.from(e.target.files || []);
    if (!files.length) return;
    setErrorMsg('');

    const invalid = files.find((f) => !isAllowedImageFile(f));
    if (invalid) {
      const msg = 'Only JPG, JPEG, PNG, and WEBP image files are supported.';
      setErrorMsg(msg);
      showToast(msg, 'info');
      return;
    }

    setUploading(true);
    setUploadProgress(10);

    try {
      const compressed = await Promise.all(files.map(compressImageFile));
      const res = await uploadProductImages(compressed, (pct) => setUploadProgress(pct));
      (res.images || []).forEach((img) => sessionUploadedRef.current.add(img.url));
      setImages((prev) => {
        const hadNone = prev.length === 0;
        const newImgs = (res.images || []).map((img, i) => ({
          ...img,
          isMain: hadNone && i === 0,
        }));
        return [...prev, ...newImgs];
      });
      showToast(`Uploaded ${(res.images || []).length} image(s) successfully`);
    } catch (err) {
      const msg = err.message || 'Image upload failed';
      setErrorMsg(msg);
      showToast(msg, 'info');
    } finally {
      setUploading(false);
      setUploadProgress(0);
      e.target.value = '';
    }
  };

  const setMainImage = (idx) => {
    setImages((prev) => prev.map((img, i) => ({ ...img, isMain: i === idx })));
  };

  const removeImage = async (idx) => {
    const target = images[idx];
    setImages((prev) => {
      const next = prev.filter((_, i) => i !== idx);
      if (next.length > 0 && !next.some((img) => img.isMain)) {
        next[0].isMain = true;
      }
      return next;
    });

    // If this image was uploaded in the current unsaved session, remove it from storage immediately
    if (target && sessionUploadedRef.current.has(target.url)) {
      sessionUploadedRef.current.delete(target.url);
      try {
        await apiRequest('/upload', {
          method: 'DELETE',
          body: JSON.stringify({ url: target.url, publicId: target.publicId }),
        });
        showToast('Removed uploaded image from storage', 'info');
      } catch {
        // Ignore cleanup failure in UI
      }
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMsg('');

    const fail = (msg) => {
      setErrorMsg(msg);
      showToast(msg, 'info');
    };

    if (!name.trim()) return fail('Please enter the product name.');
    if (!categoryId) return fail('Please select a category.');
    if (!originalPrice || Number(originalPrice) <= 0) {
      return fail('Please enter a valid original price.');
    }
    if (discountPrice && Number(discountPrice) > Number(originalPrice)) {
      return fail('Discount price cannot be greater than original price.');
    }
    if (images.length === 0) {
      return fail('Please upload at least one product photo.');
    }
    if (sizes.length === 0) {
      return fail('Please select at least one available size.');
    }

    setSaving(true);
    try {
      const payload = {
        name: name.trim(),
        category: categoryId,
        originalPrice: Number(originalPrice),
        discountPrice: discountPrice ? Number(discountPrice) : Number(originalPrice),
        sizes,
        description: description.trim() || `${name.trim()} — Premium Menswear`,
        images,
        isAvailable,
        isActive,
        isNewArrival,
      };

      if (editingProduct) {
        await apiRequest(`/products/${editingProduct._id || editingProduct.id}`, {
          method: 'PUT',
          body: JSON.stringify(payload),
        });
        showToast('Product updated!');
      } else {
        await apiRequest('/products', {
          method: 'POST',
          body: JSON.stringify(payload),
        });
        showToast('New product added to your store!');
      }
      onSaved();
    } catch (err) {
      fail(err.message || 'Could not save product.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="rounded-2xl bg-[var(--bg-surface)] border border-[var(--border-subtle)] p-5 sm:p-8 space-y-6"
    >
      <div className="flex items-center justify-between pb-4 border-b border-[var(--border-subtle)]">
        <div>
          <h2 className="font-editorial text-2xl sm:text-3xl font-semibold">
            {editingProduct ? 'Edit Product' : 'Add New Product'}
          </h2>
          <p className="text-xs text-[var(--text-muted)] mt-0.5">
            Fill in the details below and click Save — changes appear live on your store.
          </p>
        </div>
        <button
          type="button"
          onClick={onCancel}
          className="p-2 rounded-lg border border-[var(--border-subtle)] hover:border-[#C6A46C]"
          aria-label="Cancel"
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      {/* 1. Product Name & Category */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        <div>
          <label className="block text-xs uppercase tracking-[0.16em] font-semibold mb-1.5">
            1. Product Name *
          </label>
          <input
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="e.g. Premium Cotton Casual Shirt"
            className="w-full px-4 py-3 rounded-xl bg-[var(--bg-primary)] border border-[var(--border-subtle)] text-sm outline-none focus:border-[#C6A46C]"
          />
        </div>

        <div>
          <label className="block text-xs uppercase tracking-[0.16em] font-semibold mb-1.5">
            3. Category *
          </label>
          <select
            value={categoryId}
            onChange={(e) => handleCategoryChange(e.target.value)}
            className="w-full px-4 py-3 rounded-xl bg-[var(--bg-primary)] border border-[var(--border-subtle)] text-sm outline-none focus:border-[#C6A46C]"
          >
            <option value="">Select Category</option>
            {categories.map((cat) => (
              <option key={cat._id} value={cat._id}>
                {cat.name}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* 2. Product Images Upload */}
      <div className="space-y-3">
        <label className="block text-xs uppercase tracking-[0.16em] font-semibold">
          2. Product Images * (Single or Multiple — JPG, PNG, WEBP)
        </label>

        <label className="flex flex-col items-center justify-center p-6 rounded-xl border-2 border-dashed border-[var(--border-subtle)] hover:border-[#C6A46C] bg-[var(--bg-primary)] cursor-pointer transition-colors">
          <UploadCloud className="w-7 h-7 text-[#C6A46C] mb-2" />
          <span className="text-sm font-medium">
            {images.length > 0 ? 'Click to Upload More Photos' : 'Click to Upload Product Photos'}
          </span>
          <span className="text-xs text-[var(--text-muted)] mt-1 text-center">
            Select 1 or up to 10 photos at once (hold Ctrl / Shift or tap multiple on mobile)
          </span>
          <input
            type="file"
            accept=".jpg,.jpeg,.png,.webp,image/jpeg,image/png,image/webp"
            multiple
            onChange={handleImageSelect}
            className="hidden"
          />
        </label>

        {uploading && (
          <div className="space-y-1.5">
            <div className="flex justify-between text-xs">
              <span>Uploading images...</span>
              <span className="font-semibold text-[#C6A46C]">{uploadProgress}%</span>
            </div>
            <div className="h-2 w-full rounded-full bg-[var(--bg-secondary)] overflow-hidden">
              <div
                className="h-full bg-[#C6A46C] transition-all duration-200"
                style={{ width: `${uploadProgress}%` }}
              />
            </div>
          </div>
        )}

        {images.length > 0 && (
          <div className="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-5 gap-3 pt-2">
            {images.map((img, idx) => (
              <div
                key={`${img.url}-${idx}`}
                className={`relative rounded-xl overflow-hidden border-2 bg-[var(--bg-secondary)] ${
                  img.isMain ? 'border-[#C6A46C]' : 'border-[var(--border-subtle)]'
                }`}
              >
                <div className="aspect-[3/4]">
                  <img
                    src={assetUrl(img.url)}
                    alt={`Preview ${idx + 1}`}
                    className="w-full h-full object-cover"
                  />
                </div>
                <div className="p-2 flex items-center justify-between gap-1 bg-[var(--bg-surface)]">
                  <button
                    type="button"
                    onClick={() => setMainImage(idx)}
                    className={`text-[10px] uppercase tracking-wider font-semibold inline-flex items-center gap-1 ${
                      img.isMain ? 'text-[#C6A46C]' : 'text-[var(--text-muted)] hover:text-[#C6A46C]'
                    }`}
                  >
                    <Star className={`w-3 h-3 ${img.isMain ? 'fill-current' : ''}`} />
                    {img.isMain ? 'Main' : 'Set Main'}
                  </button>
                  <button
                    type="button"
                    onClick={() => removeImage(idx)}
                    aria-label="Remove image"
                    className="p-1 text-red-500 hover:bg-red-500/10 rounded"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* 4 & 5. Pricing */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-5 items-end">
        <div>
          <label className="block text-xs uppercase tracking-[0.16em] font-semibold mb-1.5">
            4. Original Price (₹) *
          </label>
          <input
            type="number"
            min="0"
            value={originalPrice}
            onChange={(e) => setOriginalPrice(e.target.value)}
            placeholder="e.g. 1999"
            className="w-full px-4 py-3 rounded-xl bg-[var(--bg-primary)] border border-[var(--border-subtle)] text-sm outline-none focus:border-[#C6A46C]"
          />
        </div>

        <div>
          <label className="block text-xs uppercase tracking-[0.16em] font-semibold mb-1.5">
            5. Discount Price (₹)
          </label>
          <input
            type="number"
            min="0"
            value={discountPrice}
            onChange={(e) => setDiscountPrice(e.target.value)}
            placeholder="e.g. 1499 (optional)"
            className="w-full px-4 py-3 rounded-xl bg-[var(--bg-primary)] border border-[var(--border-subtle)] text-sm outline-none focus:border-[#C6A46C]"
          />
        </div>

        <div className="p-3 rounded-xl bg-[var(--bg-secondary)]/70 border border-[var(--border-subtle)] text-center">
          <p className="text-[10px] uppercase tracking-[0.16em] text-[var(--text-muted)]">
            Customer Discount
          </p>
          <p className="text-lg font-semibold text-[#C6A46C]">{discountPreview}% OFF</p>
        </div>
      </div>

      {/* 6. Available Sizes with Dynamic Pattern Switcher */}
      <div className="space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <label className="block text-xs uppercase tracking-[0.16em] font-semibold">
            6. Available Sizes *
          </label>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => handlePatternSwitch('shirt')}
              className={`px-3 py-1.5 rounded-lg text-[11px] font-semibold border transition-colors ${
                sizePattern === 'shirt'
                  ? 'bg-[#C6A46C] text-[#111111] border-transparent'
                  : 'border-[var(--border-subtle)] hover:border-[#C6A46C]'
              }`}
            >
              Shirt / T-Shirt (S – 6XL)
            </button>
            <button
              type="button"
              onClick={() => handlePatternSwitch('pant')}
              className={`px-3 py-1.5 rounded-lg text-[11px] font-semibold border transition-colors ${
                sizePattern === 'pant'
                  ? 'bg-[#C6A46C] text-[#111111] border-transparent'
                  : 'border-[var(--border-subtle)] hover:border-[#C6A46C]'
              }`}
            >
              Pant / Jeans (28 – 50)
            </button>
            <button
              type="button"
              onClick={() => setSizes(activeSizeOptions)}
              className="px-2.5 py-1.5 rounded-lg border border-[var(--border-subtle)] text-[11px] hover:border-[#C6A46C]"
            >
              Select All
            </button>
            <button
              type="button"
              onClick={() => setSizes([])}
              className="px-2.5 py-1.5 rounded-lg border border-[var(--border-subtle)] text-[11px] hover:border-red-400"
            >
              Clear
            </button>
          </div>
        </div>

        <div className="flex flex-wrap gap-2">
          {activeSizeOptions.map((sz) => {
            const active = sizes.includes(sz);
            return (
              <button
                key={sz}
                type="button"
                onClick={() => toggleSize(sz)}
                className={`min-w-[46px] h-10 px-3 rounded-lg text-xs font-semibold border transition-colors ${
                  active
                    ? 'bg-[#111111] text-[#F7F6F2] dark:bg-[#C6A46C] dark:text-[#111111] border-transparent'
                    : 'border-[var(--border-subtle)] hover:border-[#C6A46C]'
                }`}
              >
                {sz}
              </button>
            );
          })}
        </div>
      </div>

      {/* 7. Product Description */}
      <div>
        <label className="block text-xs uppercase tracking-[0.16em] font-semibold mb-1.5">
          7. Product Description
        </label>
        <textarea
          rows={3}
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          placeholder="Describe fabric, fit, and styling occasions..."
          className="w-full px-4 py-3 rounded-xl bg-[var(--bg-primary)] border border-[var(--border-subtle)] text-sm outline-none focus:border-[#C6A46C]"
        />
      </div>

      {/* 8. Product Availability & Status */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 p-4 rounded-xl bg-[var(--bg-secondary)]/60 border border-[var(--border-subtle)]">
        <label className="flex items-center justify-between gap-2 text-xs font-medium cursor-pointer">
          <span>8. In Stock (Available)</span>
          <input
            type="checkbox"
            checked={isAvailable}
            onChange={(e) => setIsAvailable(e.target.checked)}
            className="w-4 h-4 accent-[#C6A46C]"
          />
        </label>

        <label className="flex items-center justify-between gap-2 text-xs font-medium cursor-pointer">
          <span>Show on Website (Active)</span>
          <input
            type="checkbox"
            checked={isActive}
            onChange={(e) => setIsActive(e.target.checked)}
            className="w-4 h-4 accent-[#C6A46C]"
          />
        </label>

        <label className="flex items-center justify-between gap-2 text-xs font-medium cursor-pointer">
          <span>Mark as New Arrival</span>
          <input
            type="checkbox"
            checked={isNewArrival}
            onChange={(e) => setIsNewArrival(e.target.checked)}
            className="w-4 h-4 accent-[#C6A46C]"
          />
        </label>
      </div>

      {errorMsg && (
        <div className="p-3.5 rounded-xl bg-red-500/10 border border-red-500/30 text-xs sm:text-sm text-red-600 dark:text-red-400">
          {errorMsg}
        </div>
      )}

      <div className="flex flex-wrap items-center gap-3 pt-2">
        <button
          type="submit"
          disabled={saving || uploading}
          className="px-8 py-3.5 rounded-xl bg-[#111111] text-[#F7F6F2] dark:bg-[#C6A46C] dark:text-[#111111] text-xs uppercase tracking-[0.2em] font-semibold inline-flex items-center gap-2 hover:opacity-90 disabled:opacity-50"
        >
          <ImagePlus className="w-4 h-4" />
          {saving ? 'Saving...' : editingProduct ? 'Save Changes' : 'Save & Publish Product'}
        </button>

        <button
          type="button"
          onClick={onCancel}
          className="px-6 py-3.5 rounded-xl border border-[var(--border-subtle)] text-xs uppercase tracking-[0.18em] font-semibold"
        >
          Cancel
        </button>
      </div>
    </form>
  );
}
