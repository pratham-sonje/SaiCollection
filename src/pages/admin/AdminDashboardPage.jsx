import { useCallback, useEffect, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  CheckCircle2,
  Edit3,
  Eye,
  EyeOff,
  FolderKanban,
  ImagePlus,
  LogOut,
  Package,
  Plus,
  Search,
  Settings,
  Store,
  Trash2,
  UploadCloud,
  X,
  XCircle,
} from 'lucide-react';
import { formatPrice } from '../../config/brand';
import { useAdminAuth } from '../../context/AdminAuthContext';
import { useStore } from '../../context/StoreContext';
import { apiRequest, uploadProductImages } from '../../services/api';
import { assetUrl } from '../../utils/assetUrl';
import { compressImageFile, isAllowedImageFile } from '../../utils/imageUpload';
import { sortCategoriesAscending } from '../../utils/normalizeProduct';
import AdminProductForm from './AdminProductForm';

const DEFAULT_CATEGORY_IMAGE = 'images/hero-model.jpg';

export default function AdminDashboardPage() {
  const { admin, authLoading, logout } = useAdminAuth();
  const { refreshCatalog, storeSettings, showToast } = useStore();
  const navigate = useNavigate();

  const [tab, setTab] = useState('products'); // 'products' | 'form' | 'categories' | 'settings'
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState({
    totalProducts: 0,
    availableProducts: 0,
    outOfStockProducts: 0,
    activeProducts: 0,
    inactiveProducts: 0,
    totalCategories: 0,
  });
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [editingProduct, setEditingProduct] = useState(null);

  // Category management state
  const [catName, setCatName] = useState('');
  const [catSubtitle, setCatSubtitle] = useState('');
  const [catImage, setCatImage] = useState('');
  const [catImagePublicId, setCatImagePublicId] = useState('');
  const [catUploading, setCatUploading] = useState(false);
  const [catUploadProgress, setCatUploadProgress] = useState(0);
  const [editingCat, setEditingCat] = useState(null);
  const sessionCatUploadRef = useRef(null);

  // Settings form state
  const [settingsForm, setSettingsForm] = useState(storeSettings);
  const [pwdForm, setPwdForm] = useState({ currentPassword: '', newPassword: '' });

  useEffect(() => {
    if (!authLoading && !admin) {
      navigate('/admin/login', { replace: true });
    }
  }, [admin, authLoading, navigate]);

  const loadDashboard = useCallback(async () => {
    if (!admin) return;
    setLoading(true);
    try {
      const [dashRes, catRes, setRes] = await Promise.all([
        apiRequest('/products/admin/dashboard'),
        apiRequest('/categories/admin/all'),
        apiRequest('/settings'),
      ]);
      setStats(dashRes.stats || {});
      setProducts(dashRes.products || []);
      setCategories(sortCategoriesAscending(catRes.categories || []));
      if (setRes.settings) setSettingsForm(setRes.settings);
    } catch (err) {
      showToast(err.message || 'Could not load dashboard data', 'info');
    } finally {
      setLoading(false);
    }
  }, [admin, showToast]);

  useEffect(() => {
    if (admin) {
      loadDashboard();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [admin]);

  const toggleProductField = async (prod, field, value, successMsg) => {
    try {
      await apiRequest(`/products/${prod._id}`, {
        method: 'PUT',
        body: JSON.stringify({ [field]: value }),
      });
      showToast(successMsg);
      await Promise.all([loadDashboard(), refreshCatalog()]);
    } catch (err) {
      showToast(err.message || 'Action failed', 'info');
    }
  };

  const handleDeleteProduct = async (prod) => {
    if (!window.confirm(`Delete "${prod.name}" permanently?`)) return;
    try {
      await apiRequest(`/products/${prod._id}`, { method: 'DELETE' });
      showToast('Product deleted');
      await Promise.all([loadDashboard(), refreshCatalog()]);
    } catch (err) {
      showToast(err.message || 'Delete failed', 'info');
    }
  };

  const cleanupUnsavedCatUpload = async () => {
    const pending = sessionCatUploadRef.current;
    if (!pending) return;
    sessionCatUploadRef.current = null;
    try {
      await apiRequest('/upload', {
        method: 'DELETE',
        body: JSON.stringify({ url: pending.url, publicId: pending.publicId }),
      });
    } catch {
      // Ignore cleanup failure in UI
    }
  };

  const resetCategoryForm = async (discardUnsavedUpload = false) => {
    if (discardUnsavedUpload) {
      await cleanupUnsavedCatUpload();
    } else {
      sessionCatUploadRef.current = null;
    }
    setEditingCat(null);
    setCatName('');
    setCatSubtitle('');
    setCatImage('');
    setCatImagePublicId('');
  };

  const handleCategoryImageSelect = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!isAllowedImageFile(file)) {
      showToast('Only JPG, JPEG, PNG, and WEBP images are supported.', 'info');
      e.target.value = '';
      return;
    }

    setCatUploading(true);
    setCatUploadProgress(10);
    try {
      const compressed = await compressImageFile(file);
      const res = await uploadProductImages([compressed], (pct) => setCatUploadProgress(pct));
      const uploaded = res.images?.[0];
      if (uploaded?.url) {
        await cleanupUnsavedCatUpload();
        sessionCatUploadRef.current = {
          url: uploaded.url,
          publicId: uploaded.publicId || '',
        };
        setCatImage(uploaded.url);
        setCatImagePublicId(uploaded.publicId || '');
        showToast('Category photo uploaded');
      }
    } catch (err) {
      showToast(err.message || 'Category image upload failed', 'info');
    } finally {
      setCatUploading(false);
      setCatUploadProgress(0);
      e.target.value = '';
    }
  };

  const handleRemoveCategoryImage = async () => {
    await cleanupUnsavedCatUpload();
    setCatImage('');
    setCatImagePublicId('');
    showToast('Category photo removed (will use default image)', 'info');
  };

  const handleSaveCategory = async (e) => {
    e.preventDefault();
    if (!catName.trim()) return;
    const finalImage = catImage.trim() || DEFAULT_CATEGORY_IMAGE;
    const finalPublicId = finalImage === DEFAULT_CATEGORY_IMAGE ? '' : catImagePublicId;
    try {
      if (editingCat) {
        await apiRequest(`/categories/${editingCat._id}`, {
          method: 'PUT',
          body: JSON.stringify({
            name: catName,
            subtitle: catSubtitle,
            image: finalImage,
            imagePublicId: finalPublicId,
          }),
        });
        showToast('Category updated');
      } else {
        await apiRequest('/categories', {
          method: 'POST',
          body: JSON.stringify({
            name: catName,
            subtitle: catSubtitle,
            image: finalImage,
            imagePublicId: finalPublicId,
          }),
        });
        showToast('Category added');
      }
      await resetCategoryForm(false);
      await Promise.all([loadDashboard(), refreshCatalog()]);
    } catch (err) {
      showToast(err.message || 'Could not save category', 'info');
    }
  };

  const handleDeleteCategory = async (cat) => {
    const count = cat.productCount || 0;
    const msg =
      count > 0
        ? `Category "${cat.name}" has ${count} product(s). Deleting it will unassign and hide those products until reassigned. Delete anyway?`
        : `Delete category "${cat.name}"?`;
    if (!window.confirm(msg)) return;
    try {
      const url = count > 0 ? `/categories/${cat._id}?force=true` : `/categories/${cat._id}`;
      const res = await apiRequest(url, { method: 'DELETE' });
      if (editingCat?._id === cat._id) {
        await resetCategoryForm(true);
      }
      showToast(res.message || 'Category deleted');
      await Promise.all([loadDashboard(), refreshCatalog()]);
    } catch (err) {
      showToast(err.message || 'Delete category failed', 'info');
    }
  };

  const handleSaveSettings = async (e) => {
    e.preventDefault();
    try {
      await apiRequest('/settings', {
        method: 'PUT',
        body: JSON.stringify(settingsForm),
      });
      showToast('Store & WhatsApp settings saved!');
      await refreshCatalog();
    } catch (err) {
      showToast(err.message || 'Failed to save settings', 'info');
    }
  };

  const handleChangePassword = async (e) => {
    e.preventDefault();
    try {
      await apiRequest('/auth/change-password', {
        method: 'POST',
        body: JSON.stringify(pwdForm),
      });
      showToast('Admin password updated!');
      setPwdForm({ currentPassword: '', newPassword: '' });
    } catch (err) {
      showToast(err.message || 'Password update failed', 'info');
    }
  };

  const filteredProducts = products.filter((p) => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return true;
    return (
      p.name.toLowerCase().includes(q) ||
      (p.categoryName || '').toLowerCase().includes(q) ||
      (p.productCode || '').toLowerCase().includes(q)
    );
  });

  if (authLoading || !admin) {
    return (
      <div className="py-24 text-center text-sm text-[var(--text-muted)]">
        Checking store admin session...
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12 space-y-8">
      {/* Admin Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-[var(--border-subtle)]">
        <div>
          <p className="text-[11px] uppercase tracking-[0.22em] text-[#C6A46C] font-semibold">
            Store Management Panel
          </p>
          <h1 className="font-editorial text-3xl sm:text-4xl font-semibold mt-0.5">
            Welcome, {admin.name}
          </h1>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={() => {
              setEditingProduct(null);
              setTab('form');
            }}
            className="px-4 py-2.5 rounded-xl bg-[#111111] text-[#F7F6F2] dark:bg-[#C6A46C] dark:text-[#111111] text-xs uppercase tracking-[0.16em] font-semibold inline-flex items-center gap-1.5"
          >
            <Plus className="w-4 h-4" /> Add New Product
          </button>

          <Link
            to="/"
            className="px-4 py-2.5 rounded-xl border border-[var(--border-subtle)] hover:border-[#C6A46C] text-xs uppercase tracking-[0.16em] font-semibold inline-flex items-center gap-1.5"
          >
            <Store className="w-4 h-4" /> View Store
          </Link>

          <button
            type="button"
            onClick={async () => {
              await logout();
              navigate('/admin/login');
            }}
            className="px-4 py-2.5 rounded-xl border border-red-500/30 text-red-600 dark:text-red-400 hover:bg-red-500/10 text-xs uppercase tracking-[0.16em] font-semibold inline-flex items-center gap-1.5"
          >
            <LogOut className="w-4 h-4" /> Log Out
          </button>
        </div>
      </div>

      {/* Dashboard Statistics Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3.5">
        {[
          { label: 'Total Products', value: stats.totalProducts, color: 'text-[var(--text-primary)]' },
          { label: 'Available (In Stock)', value: stats.availableProducts, color: 'text-emerald-600 dark:text-emerald-400' },
          { label: 'Out of Stock', value: stats.outOfStockProducts, color: 'text-red-500' },
          { label: 'Active (Visible)', value: stats.activeProducts, color: 'text-[#C6A46C]' },
          { label: 'Inactive (Hidden)', value: stats.inactiveProducts, color: 'text-[var(--text-muted)]' },
          { label: 'Total Categories', value: stats.totalCategories, color: 'text-[var(--text-primary)]' },
        ].map((card) => (
          <div
            key={card.label}
            className="p-4 rounded-xl bg-[var(--bg-surface)] border border-[var(--border-subtle)]"
          >
            <p className="text-[11px] uppercase tracking-wider text-[var(--text-muted)]">
              {card.label}
            </p>
            <p className={`font-editorial text-3xl font-semibold mt-1 ${card.color}`}>
              {card.value}
            </p>
          </div>
        ))}
      </div>

      {/* Navigation Tabs */}
      <div className="flex flex-wrap gap-2 border-b border-[var(--border-subtle)] pb-4">
        {[
          { id: 'products', label: 'View Products', icon: Package },
          { id: 'form', label: editingProduct ? 'Edit Product' : 'Add Product', icon: Plus },
          { id: 'categories', label: 'Categories', icon: FolderKanban },
          { id: 'settings', label: 'WhatsApp & Settings', icon: Settings },
        ].map((item) => (
          <button
            key={item.id}
            type="button"
            onClick={() => {
              if (item.id === 'form' && tab !== 'form') setEditingProduct(null);
              setTab(item.id);
            }}
            className={`px-4 py-2.5 rounded-xl text-xs uppercase tracking-[0.16em] font-semibold inline-flex items-center gap-2 transition-colors border ${
              tab === item.id
                ? 'bg-[#111111] text-[#F7F6F2] dark:bg-[#C6A46C] dark:text-[#111111] border-transparent'
                : 'bg-[var(--bg-surface)] border-[var(--border-subtle)] hover:border-[#C6A46C]'
            }`}
          >
            <item.icon className="w-4 h-4" />
            {item.label}
          </button>
        ))}
      </div>

      {/* Tab Content */}
      {tab === 'form' && (
        <AdminProductForm
          categories={categories}
          editingProduct={editingProduct}
          showToast={showToast}
          onCancel={() => {
            setEditingProduct(null);
            setTab('products');
          }}
          onSaved={async () => {
            setEditingProduct(null);
            setTab('products');
            await Promise.all([loadDashboard(), refreshCatalog()]);
          }}
        />
      )}

      {tab === 'products' && (
        <div className="space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="relative w-full sm:w-80">
              <Search className="w-4 h-4 text-[var(--text-muted)] absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search by product name or ID..."
                className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-[var(--bg-surface)] border border-[var(--border-subtle)] text-xs outline-none focus:border-[#C6A46C]"
              />
            </div>
            <p className="text-xs text-[var(--text-muted)]">
              Showing {filteredProducts.length} products (sorted by most recently updated)
            </p>
          </div>

          {loading ? (
            <p className="py-12 text-center text-sm text-[var(--text-muted)]">
              Loading products...
            </p>
          ) : filteredProducts.length === 0 ? (
            <div className="py-16 text-center rounded-2xl border border-dashed border-[var(--border-subtle)] space-y-3">
              <p className="font-editorial text-2xl">No products found</p>
              <button
                type="button"
                onClick={() => setTab('form')}
                className="px-5 py-2.5 rounded-lg bg-[#C6A46C] text-[#111111] text-xs uppercase tracking-wider font-semibold"
              >
                + Add Your First Product
              </button>
            </div>
          ) : (
            <div className="space-y-3">
              {filteredProducts.map((prod) => {
                const mainImg =
                  prod.images?.find((i) => i.isMain)?.url || prod.images?.[0]?.url || '';
                return (
                  <div
                    key={prod._id}
                    className="p-4 rounded-2xl bg-[var(--bg-surface)] border border-[var(--border-subtle)] flex flex-col lg:flex-row lg:items-center justify-between gap-4"
                  >
                    <div className="flex items-center gap-4 min-w-0">
                      <img
                        src={assetUrl(mainImg)}
                        alt={prod.name}
                        className="w-16 h-20 rounded-xl object-cover bg-[var(--bg-secondary)] shrink-0"
                      />
                      <div className="min-w-0 space-y-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-[var(--bg-secondary)]">
                            {prod.productCode}
                          </span>
                          <span
                            className={`text-[10px] font-semibold px-2 py-0.5 rounded-full ${
                              prod.isAvailable
                                ? 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-400'
                                : 'bg-red-500/15 text-red-600'
                            }`}
                          >
                            {prod.isAvailable ? 'Available' : 'Out of Stock'}
                          </span>
                          <span
                            className={`text-[10px] font-semibold px-2 py-0.5 rounded-full ${
                              prod.isActive
                                ? 'bg-[#C6A46C]/20 text-[#9b7a42] dark:text-[#C6A46C]'
                                : 'bg-gray-500/15 text-[var(--text-muted)]'
                            }`}
                          >
                            {prod.isActive ? 'Active' : 'Hidden'}
                          </span>
                        </div>

                        <h3 className="font-medium text-sm sm:text-base truncate">
                          {prod.name}
                        </h3>
                        <p className="text-xs text-[var(--text-muted)]">
                          {prod.category?.name || prod.categoryName} •{' '}
                          <strong className="text-[var(--text-primary)]">
                            {formatPrice(prod.discountPrice)}
                          </strong>
                          {prod.originalPrice > prod.discountPrice && (
                            <span className="ml-1.5 line-through">
                              {formatPrice(prod.originalPrice)}
                            </span>
                          )}{' '}
                          • Sizes: {prod.sizes?.join(', ')}
                        </p>
                      </div>
                    </div>

                    {/* Simple One-Click Owner Actions */}
                    <div className="flex flex-wrap items-center gap-2 shrink-0">
                      <button
                        type="button"
                        onClick={() => {
                          setEditingProduct({
                            ...prod,
                            imageObjects: prod.images,
                          });
                          setTab('form');
                        }}
                        className="px-3 py-2 rounded-lg border border-[var(--border-subtle)] hover:border-[#C6A46C] text-xs font-medium inline-flex items-center gap-1.5"
                      >
                        <Edit3 className="w-3.5 h-3.5" /> Edit
                      </button>

                      <button
                        type="button"
                        onClick={() =>
                          toggleProductField(
                            prod,
                            'isAvailable',
                            !prod.isAvailable,
                            prod.isAvailable ? 'Marked as Out of Stock' : 'Marked as Available'
                          )
                        }
                        className="px-3 py-2 rounded-lg border border-[var(--border-subtle)] hover:border-[#C6A46C] text-xs font-medium inline-flex items-center gap-1.5"
                      >
                        {prod.isAvailable ? (
                          <>
                            <XCircle className="w-3.5 h-3.5 text-amber-500" /> Mark Out of Stock
                          </>
                        ) : (
                          <>
                            <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500" /> Mark Available
                          </>
                        )}
                      </button>

                      <button
                        type="button"
                        onClick={() =>
                          toggleProductField(
                            prod,
                            'isActive',
                            !prod.isActive,
                            prod.isActive ? 'Product hidden from store' : 'Product activated'
                          )
                        }
                        className="px-3 py-2 rounded-lg border border-[var(--border-subtle)] hover:border-[#C6A46C] text-xs font-medium inline-flex items-center gap-1.5"
                      >
                        {prod.isActive ? (
                          <>
                            <EyeOff className="w-3.5 h-3.5" /> Deactivate
                          </>
                        ) : (
                          <>
                            <Eye className="w-3.5 h-3.5 text-[#C6A46C]" /> Activate
                          </>
                        )}
                      </button>

                      <button
                        type="button"
                        onClick={() => handleDeleteProduct(prod)}
                        className="px-3 py-2 rounded-lg border border-red-500/30 text-red-600 dark:text-red-400 hover:bg-red-500/10 text-xs font-medium inline-flex items-center gap-1"
                      >
                        <Trash2 className="w-3.5 h-3.5" /> Delete
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {tab === 'categories' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          <form
            onSubmit={handleSaveCategory}
            className="lg:col-span-5 p-6 rounded-2xl bg-[var(--bg-surface)] border border-[var(--border-subtle)] space-y-4 self-start"
          >
            <h2 className="font-editorial text-2xl font-semibold">
              {editingCat ? 'Edit Category' : 'Add New Category'}
            </h2>
            <div>
              <label className="block text-xs uppercase tracking-[0.16em] mb-1.5">
                Category Name *
              </label>
              <input
                type="text"
                value={catName}
                onChange={(e) => setCatName(e.target.value)}
                placeholder="e.g. Festive Kurtas"
                className="w-full px-4 py-2.5 rounded-xl bg-[var(--bg-primary)] border border-[var(--border-subtle)] text-sm outline-none focus:border-[#C6A46C]"
              />
            </div>
            <div>
              <label className="block text-xs uppercase tracking-[0.16em] mb-1.5">
                Short Subtitle
              </label>
              <input
                type="text"
                value={catSubtitle}
                onChange={(e) => setCatSubtitle(e.target.value)}
                placeholder="e.g. Silk & Cotton Sets"
                className="w-full px-4 py-2.5 rounded-xl bg-[var(--bg-primary)] border border-[var(--border-subtle)] text-sm outline-none focus:border-[#C6A46C]"
              />
            </div>

            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label className="block text-xs uppercase tracking-[0.16em]">
                  Category Photo (Optional)
                </label>
                <span className="text-[10px] text-[var(--text-muted)]">
                  Uses default image if skipped
                </span>
              </div>

              <div className="flex items-center gap-4 p-3 rounded-xl bg-[var(--bg-primary)] border border-[var(--border-subtle)]">
                <div className="w-16 h-20 rounded-lg overflow-hidden bg-[var(--bg-secondary)] border border-[var(--border-subtle)] shrink-0">
                  <img
                    src={assetUrl(catImage || DEFAULT_CATEGORY_IMAGE)}
                    alt={catName || 'Category preview'}
                    onError={(e) => {
                      e.currentTarget.onerror = null;
                      e.currentTarget.src = assetUrl(DEFAULT_CATEGORY_IMAGE);
                    }}
                    className="w-full h-full object-cover object-top"
                  />
                </div>

                <div className="flex-1 min-w-0 space-y-2">
                  <p className="text-xs font-medium truncate">
                    {catImage && catImage !== DEFAULT_CATEGORY_IMAGE
                      ? 'Custom category photo'
                      : 'Default store photo'}
                  </p>
                  <div className="flex flex-wrap items-center gap-2">
                    <label className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-[var(--border-subtle)] hover:border-[#C6A46C] text-xs font-medium cursor-pointer transition-colors">
                      {catUploading ? (
                        <>
                          <UploadCloud className="w-3.5 h-3.5 text-[#C6A46C] animate-pulse" />
                          <span>{catUploadProgress}%</span>
                        </>
                      ) : (
                        <>
                          <ImagePlus className="w-3.5 h-3.5 text-[#C6A46C]" />
                          <span>{catImage && catImage !== DEFAULT_CATEGORY_IMAGE ? 'Change Photo' : 'Upload Photo'}</span>
                        </>
                      )}
                      <input
                        type="file"
                        accept=".jpg,.jpeg,.png,.webp,image/jpeg,image/png,image/webp"
                        onChange={handleCategoryImageSelect}
                        disabled={catUploading}
                        className="hidden"
                      />
                    </label>

                    {catImage && catImage !== DEFAULT_CATEGORY_IMAGE && (
                      <button
                        type="button"
                        onClick={handleRemoveCategoryImage}
                        disabled={catUploading}
                        className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-red-500/30 text-red-500 text-xs hover:bg-red-500/10 transition-colors"
                      >
                        <X className="w-3.5 h-3.5" />
                        Remove
                      </button>
                    )}
                  </div>
                </div>
              </div>
            </div>

            <div className="flex gap-2">
              <button
                type="submit"
                disabled={catUploading}
                className="flex-1 py-3 rounded-xl bg-[#111111] text-[#F7F6F2] dark:bg-[#C6A46C] dark:text-[#111111] text-xs uppercase tracking-[0.18em] font-semibold disabled:opacity-50"
              >
                {editingCat ? 'Update Category' : 'Add Category'}
              </button>
              {editingCat && (
                <button
                  type="button"
                  onClick={() => resetCategoryForm(true)}
                  className="px-4 py-3 rounded-xl border border-[var(--border-subtle)] text-xs"
                >
                  Cancel
                </button>
              )}
            </div>
          </form>

          <div className="lg:col-span-7 space-y-3">
            {categories.map((cat) => (
              <div
                key={cat._id}
                className="p-4 rounded-xl bg-[var(--bg-surface)] border border-[var(--border-subtle)] flex items-center justify-between gap-4"
              >
                <div className="flex items-center gap-3.5 min-w-0">
                  <div className="w-12 h-14 rounded-lg overflow-hidden bg-[var(--bg-secondary)] border border-[var(--border-subtle)] shrink-0">
                    <img
                      src={assetUrl(cat.image || DEFAULT_CATEGORY_IMAGE)}
                      alt={cat.name}
                      onError={(e) => {
                        e.currentTarget.onerror = null;
                        e.currentTarget.src = assetUrl(DEFAULT_CATEGORY_IMAGE);
                      }}
                      className="w-full h-full object-cover object-top"
                    />
                  </div>
                  <div className="min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <p className="font-semibold text-sm truncate">{cat.name}</p>
                      <span className="text-[10px] px-2 py-0.5 rounded-full bg-[var(--bg-secondary)] text-[var(--text-muted)]">
                        {cat.productCount || 0} products
                      </span>
                    </div>
                    <p className="text-xs text-[var(--text-muted)] truncate">
                      {cat.subtitle || cat.slug}
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={async () => {
                      await cleanupUnsavedCatUpload();
                      setEditingCat(cat);
                      setCatName(cat.name);
                      setCatSubtitle(cat.subtitle || '');
                      setCatImage(
                        cat.image && cat.image !== DEFAULT_CATEGORY_IMAGE ? cat.image : ''
                      );
                      setCatImagePublicId(cat.imagePublicId || '');
                    }}
                    className="px-3 py-1.5 rounded-lg border border-[var(--border-subtle)] text-xs"
                  >
                    Edit
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDeleteCategory(cat)}
                    className="px-3 py-1.5 rounded-lg border border-red-500/30 text-red-500 text-xs"
                  >
                    Delete
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {tab === 'settings' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          <form
            onSubmit={handleSaveSettings}
            className="lg:col-span-7 p-6 rounded-2xl bg-[var(--bg-surface)] border border-[var(--border-subtle)] space-y-4"
          >
            <h2 className="font-editorial text-2xl font-semibold">
              Store &amp; WhatsApp Ordering Settings
            </h2>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs uppercase tracking-[0.16em] mb-1.5">
                  Brand Name
                </label>
                <input
                  type="text"
                  value={settingsForm.brandName || ''}
                  onChange={(e) =>
                    setSettingsForm({ ...settingsForm, brandName: e.target.value })
                  }
                  className="w-full px-4 py-2.5 rounded-xl bg-[var(--bg-primary)] border border-[var(--border-subtle)] text-sm outline-none focus:border-[#C6A46C]"
                />
              </div>

              <div>
                <label className="block text-xs uppercase tracking-[0.16em] mb-1.5">
                  WhatsApp Number (Country Code + Digits)
                </label>
                <input
                  type="text"
                  value={settingsForm.whatsappNumber || ''}
                  onChange={(e) =>
                    setSettingsForm({ ...settingsForm, whatsappNumber: e.target.value })
                  }
                  placeholder="918483057180"
                  className="w-full px-4 py-2.5 rounded-xl bg-[var(--bg-primary)] border border-[var(--border-subtle)] text-sm outline-none focus:border-[#C6A46C]"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs uppercase tracking-[0.16em] mb-1.5">
                Hero Headline
              </label>
              <input
                type="text"
                value={settingsForm.tagline || ''}
                onChange={(e) => setSettingsForm({ ...settingsForm, tagline: e.target.value })}
                className="w-full px-4 py-2.5 rounded-xl bg-[var(--bg-primary)] border border-[var(--border-subtle)] text-sm outline-none focus:border-[#C6A46C]"
              />
            </div>

            <div>
              <label className="block text-xs uppercase tracking-[0.16em] mb-1.5">
                Top Announcement Bar Text
              </label>
              <input
                type="text"
                value={settingsForm.announcementText || ''}
                onChange={(e) =>
                  setSettingsForm({ ...settingsForm, announcementText: e.target.value })
                }
                className="w-full px-4 py-2.5 rounded-xl bg-[var(--bg-primary)] border border-[var(--border-subtle)] text-sm outline-none focus:border-[#C6A46C]"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs uppercase tracking-[0.16em] mb-1.5">
                  Call Number
                </label>
                <input
                  type="text"
                  value={settingsForm.callNumber || ''}
                  onChange={(e) =>
                    setSettingsForm({ ...settingsForm, callNumber: e.target.value })
                  }
                  className="w-full px-4 py-2.5 rounded-xl bg-[var(--bg-primary)] border border-[var(--border-subtle)] text-sm outline-none focus:border-[#C6A46C]"
                />
              </div>
              <div>
                <label className="block text-xs uppercase tracking-[0.16em] mb-1.5">
                  Instagram Handle
                </label>
                <input
                  type="text"
                  value={settingsForm.instagramHandle || ''}
                  onChange={(e) =>
                    setSettingsForm({ ...settingsForm, instagramHandle: e.target.value })
                  }
                  className="w-full px-4 py-2.5 rounded-xl bg-[var(--bg-primary)] border border-[var(--border-subtle)] text-sm outline-none focus:border-[#C6A46C]"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs uppercase tracking-[0.16em] mb-1.5">
                Store Address
              </label>
              <input
                type="text"
                value={settingsForm.address || ''}
                onChange={(e) => setSettingsForm({ ...settingsForm, address: e.target.value })}
                className="w-full px-4 py-2.5 rounded-xl bg-[var(--bg-primary)] border border-[var(--border-subtle)] text-sm outline-none focus:border-[#C6A46C]"
              />
            </div>

            <button
              type="submit"
              className="px-6 py-3 rounded-xl bg-[#111111] text-[#F7F6F2] dark:bg-[#C6A46C] dark:text-[#111111] text-xs uppercase tracking-[0.18em] font-semibold"
            >
              Save Store Settings
            </button>
          </form>

          <form
            onSubmit={handleChangePassword}
            className="lg:col-span-5 p-6 rounded-2xl bg-[var(--bg-surface)] border border-[var(--border-subtle)] space-y-4 self-start"
          >
            <h2 className="font-editorial text-2xl font-semibold">Change Admin Password</h2>
            <div>
              <label className="block text-xs uppercase tracking-[0.16em] mb-1.5">
                Current Password
              </label>
              <input
                type="password"
                value={pwdForm.currentPassword}
                onChange={(e) => setPwdForm({ ...pwdForm, currentPassword: e.target.value })}
                className="w-full px-4 py-2.5 rounded-xl bg-[var(--bg-primary)] border border-[var(--border-subtle)] text-sm outline-none focus:border-[#C6A46C]"
              />
            </div>
            <div>
              <label className="block text-xs uppercase tracking-[0.16em] mb-1.5">
                New Password (min 8 characters)
              </label>
              <input
                type="password"
                value={pwdForm.newPassword}
                onChange={(e) => setPwdForm({ ...pwdForm, newPassword: e.target.value })}
                className="w-full px-4 py-2.5 rounded-xl bg-[var(--bg-primary)] border border-[var(--border-subtle)] text-sm outline-none focus:border-[#C6A46C]"
              />
            </div>
            <button
              type="submit"
              className="w-full py-3 rounded-xl border border-[#C6A46C] text-[#C6A46C] hover:bg-[#C6A46C] hover:text-[#111111] text-xs uppercase tracking-[0.18em] font-semibold transition-colors"
            >
              Update Password
            </button>
          </form>
        </div>
      )}
    </div>
  );
}
