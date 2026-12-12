import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { BRAND_CONFIG } from '../config/brand';
import catalogSnapshot from '../data/catalogSnapshot.json';
import { CATEGORIES as FALLBACK_CATEGORIES, PRODUCTS as FALLBACK_PRODUCTS } from '../data/products';
import { apiRequest } from '../services/api';
import { normalizeCategory, normalizeProduct, sortCategoriesAscending } from '../utils/normalizeProduct';

const ALL_MENSWEAR_CATEGORY = {
  id: 'all',
  name: 'All Menswear',
  slug: 'all',
  subtitle: 'Complete Wardrobe',
  image: 'images/hero-model.jpg',
};

const HAS_SYNCED_SNAPSHOT = Boolean(catalogSnapshot?.syncedAt);
const IS_STATIC_PROD = import.meta.env.PROD && !import.meta.env.VITE_API_URL;

const StoreContext = createContext(null);
const CART_KEY = 'sai_collection_cart_v2';
const WISHLIST_KEY = 'sai_collection_wishlist_v2';

function readStorage(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
}

export function StoreProvider({ children }) {
  const [products, setProducts] = useState(() => {
    const source = HAS_SYNCED_SNAPSHOT
      ? catalogSnapshot.products || []
      : FALLBACK_PRODUCTS;
    return source.map(normalizeProduct);
  });
  const [categories, setCategories] = useState(() => {
    if (
      HAS_SYNCED_SNAPSHOT &&
      Array.isArray(catalogSnapshot.categories) &&
      catalogSnapshot.categories.length > 0
    ) {
      return sortCategoriesAscending([
        normalizeCategory(ALL_MENSWEAR_CATEGORY),
        ...catalogSnapshot.categories.map(normalizeCategory),
      ]);
    }
    return sortCategoriesAscending(FALLBACK_CATEGORIES.map(normalizeCategory));
  });
  const [storeSettings, setStoreSettings] = useState(() => ({
    brandName: BRAND_CONFIG.brandName,
    tagline: BRAND_CONFIG.tagline,
    whatsappNumber: `91${BRAND_CONFIG.whatsappNumber}`,
    callNumber: BRAND_CONFIG.callNumber,
    email: BRAND_CONFIG.email,
    address: BRAND_CONFIG.address,
    instagramHandle: BRAND_CONFIG.instagramHandle,
    announcementText: BRAND_CONFIG.announcements[0],
    ...(catalogSnapshot?.settings || {}),
  }));
  const [catalogLoading, setCatalogLoading] = useState(!IS_STATIC_PROD);
  const [backendConnected, setBackendConnected] = useState(false);

  const [cart, setCart] = useState(() => readStorage(CART_KEY, []));
  const [wishlist, setWishlist] = useState(() => readStorage(WISHLIST_KEY, []));
  const [quickViewProduct, setQuickViewProduct] = useState(null);
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [toast, setToast] = useState(null);

  const refreshCatalog = useCallback(async () => {
    if (IS_STATIC_PROD) {
      setBackendConnected(false);
      setCatalogLoading(false);
      return;
    }

    try {
      const [prodRes, catRes, setRes] = await Promise.all([
        apiRequest('/products'),
        apiRequest('/categories'),
        apiRequest('/settings'),
      ]);

      if (Array.isArray(prodRes.products) && prodRes.products.length > 0) {
        setProducts(prodRes.products.map(normalizeProduct));
      } else if (Array.isArray(prodRes.products)) {
        setProducts([]);
      }

      if (Array.isArray(catRes.categories) && catRes.categories.length > 0) {
        const normalizedCats = catRes.categories.map(normalizeCategory);
        setCategories(
          sortCategoriesAscending([
            normalizeCategory(ALL_MENSWEAR_CATEGORY),
            ...normalizedCats,
          ])
        );
      }

      if (setRes.settings) {
        setStoreSettings((prev) => ({ ...prev, ...setRes.settings }));
      }
      setBackendConnected(true);
    } catch {
      // Keep local fallback catalog when backend is not running
      setBackendConnected(false);
    } finally {
      setCatalogLoading(false);
    }
  }, []);

  useEffect(() => {
    refreshCatalog();
  }, [refreshCatalog]);

  useEffect(() => {
    try {
      localStorage.setItem(CART_KEY, JSON.stringify(cart));
    } catch {
      // Ignore storage quota issues
    }
  }, [cart]);

  useEffect(() => {
    try {
      localStorage.setItem(WISHLIST_KEY, JSON.stringify(wishlist));
    } catch {
      // Ignore storage quota issues
    }
  }, [wishlist]);

  useEffect(() => {
    if (!toast) return;
    const timer = setTimeout(() => setToast(null), 2800);
    return () => clearTimeout(timer);
  }, [toast]);

  const showToast = useCallback((message, type = 'success') => {
    setToast({ id: Date.now(), message, type });
  }, []);

  const addToCart = (rawProduct, { size = 'M', color = null, quantity = 1 } = {}) => {
    const product = normalizeProduct(rawProduct);
    if (!product.isAvailable) {
      showToast('This product is currently out of stock', 'info');
      return;
    }

    const chosenSize = size || product.sizes?.[0] || 'M';
    const chosenColor = color || product.colors?.[0]?.name || '';
    const itemKey = `${product.id}__${chosenSize}__${chosenColor}`;

    setCart((prev) => {
      const existing = prev.find((item) => item.key === itemKey);
      if (existing) {
        return prev.map((item) =>
          item.key === itemKey ? { ...item, quantity: item.quantity + quantity } : item
        );
      }
      return [
        ...prev,
        {
          key: itemKey,
          id: product.id,
          productCode: product.productCode,
          name: product.name,
          price: product.discountPrice,
          originalPrice: product.originalPrice,
          image: product.images?.[0] || '',
          category: product.categoryName || product.style,
          sizes: product.sizes,
          size: chosenSize,
          color: chosenColor,
          quantity,
        },
      ];
    });
    showToast(`Added "${product.name}" (${chosenSize}) to bag`);
  };

  const updateQuantity = (itemKey, newQuantity) => {
    if (newQuantity <= 0) {
      removeFromCart(itemKey);
      return;
    }
    setCart((prev) =>
      prev.map((item) => (item.key === itemKey ? { ...item, quantity: newQuantity } : item))
    );
  };

  const updateCartItemSize = (itemKey, newSize) => {
    setCart((prev) =>
      prev.map((item) => {
        if (item.key !== itemKey) return item;
        return {
          ...item,
          key: `${item.id}__${newSize}__${item.color}`,
          size: newSize,
        };
      })
    );
  };

  const removeFromCart = (itemKey) => {
    setCart((prev) => prev.filter((item) => item.key !== itemKey));
    showToast('Removed item from bag', 'info');
  };

  const clearCart = () => setCart([]);

  const toggleWishlist = (rawProduct) => {
    const product = normalizeProduct(rawProduct);
    const exists = wishlist.some((p) => p.id === product.id);
    if (exists) {
      setWishlist((prev) => prev.filter((p) => p.id !== product.id));
      showToast(`Removed "${product.name}" from wishlist`, 'info');
    } else {
      setWishlist((prev) => [product, ...prev]);
      showToast(`Saved "${product.name}" to wishlist`);
    }
  };

  const isInWishlist = (productId) => wishlist.some((p) => p.id === productId);

  const cartCount = useMemo(
    () => cart.reduce((sum, item) => sum + item.quantity, 0),
    [cart]
  );

  const subtotal = useMemo(
    () => cart.reduce((sum, item) => sum + item.price * item.quantity, 0),
    [cart]
  );

  return (
    <StoreContext.Provider
      value={{
        products,
        categories,
        storeSettings,
        catalogLoading,
        backendConnected,
        refreshCatalog,
        cart,
        wishlist,
        cartCount,
        subtotal,
        total: subtotal,
        quickViewProduct,
        setQuickViewProduct,
        isSearchOpen,
        setIsSearchOpen,
        toast,
        showToast,
        addToCart,
        updateQuantity,
        updateCartItemSize,
        removeFromCart,
        clearCart,
        toggleWishlist,
        isInWishlist,
      }}
    >
      {children}
    </StoreContext.Provider>
  );
}

export function useStore() {
  const ctx = useContext(StoreContext);
  if (!ctx) throw new Error('useStore must be used inside StoreProvider');
  return ctx;
}
