/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import {useEffect, useState} from 'react';
import {MotionConfig} from 'motion/react';
import {LanguageProvider} from './context/LanguageContext';
import {AuthProvider, useAuth} from './context/AuthContext';
import {SiteConfigProvider, useSiteConfig} from './context/SiteConfigContext';
import {CatalogProvider, useCatalog} from './context/CatalogContext';
import {OrdersProvider, useOrders} from './context/OrdersContext';
import {StoreLinksProvider} from './context/StoreLinksContext';
import {LogoProvider} from './context/LogoContext';
import {WishlistProvider, useWishlist} from './context/WishlistContext';
import {ErrorBoundary} from './components/ErrorBoundary';
import {Header, PageRoute} from './components/Header';
import {Footer} from './components/Footer';
import {SplashScreen} from './components/SplashScreen';
import {OwnerLogoModal} from './components/OwnerLogoModal';
import {AdminLoginModal} from './components/AdminLoginModal';
import {AdminDriveLinksModal} from './components/AdminDriveLinksModal';
import {OfflineIndicator} from './components/OfflineIndicator';
import {ProductDetailModal} from './components/ProductDetailModal';
import {CartDrawer, CartItem} from './components/CartDrawer';
import {WishlistDrawer} from './components/WishlistDrawer';
import {SizeChartModal} from './components/SizeChartModal';
import {AddProductModal} from './components/AddProductModal';
import {HomePage} from './pages/HomePage';
import {ProductsPage} from './pages/ProductsPage';
import {PriceListPage} from './pages/PriceListPage';
import {GalleriesPage} from './pages/GalleriesPage';
import {OrdersPage} from './pages/OrdersPage';
import {AccountPage} from './pages/AccountPage';
import {ContactPage} from './pages/ContactPage';
import {ProductItem, TrendyCategoryId, getCategoryMeta} from './data/catalog';

const CART_STORAGE_KEY = 'trendy_collection_cart_v1';

function StorefrontShell() {
  const {isAdmin} = useAuth();
  const {hasPendingSync} = useCatalog();
  const {settings, syncing: siteSyncing} = useSiteConfig();
  const {syncingOrders} = useOrders();
  const {wishlistIds} = useWishlist();

  const [currentPage, setCurrentPage] = useState<PageRoute>(() => {
    if (typeof window !== 'undefined') {
      const params = new URLSearchParams(window.location.search);
      if (params.get('app') === 'android') {
        return 'contact';
      }
    }
    return 'home';
  });

  const [shopCategory, setShopCategory] = useState<TrendyCategoryId | 'all'>('all');
  const [showSplash, setShowSplash] = useState(true);
  const [logoModalOpen, setLogoModalOpen] = useState(false);
  const [addProductOpen, setAddProductOpen] = useState(false);
  const [productToEdit, setProductToEdit] = useState<ProductItem | null>(null);
  const [adminModalOpen, setAdminModalOpen] = useState(false);
  const [driveLinksOpen, setDriveLinksOpen] = useState(false);
  const [sizeChartOpen, setSizeChartOpen] = useState(false);
  const [selectedProduct, setSelectedProduct] = useState<ProductItem | null>(null);
  const [cartOpen, setCartOpen] = useState(false);
  const [wishlistOpen, setWishlistOpen] = useState(false);

  const [cartItems, setCartItems] = useState<CartItem[]>(() => {
    try {
      const saved = localStorage.getItem(CART_STORAGE_KEY);
      return saved ? (JSON.parse(saved) as CartItem[]) : [];
    } catch {
      return [];
    }
  });

  useEffect(() => {
    if (!isAdmin) {
      setAddProductOpen(false);
      setProductToEdit(null);
      setLogoModalOpen(false);
      setDriveLinksOpen(false);
    }
  }, [isAdmin]);

  useEffect(() => {
    try {
      localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(cartItems));
    } catch {
      // ignore storage errors
    }
  }, [cartItems]);

  const handleNavigate = (page: PageRoute) => {
    if (page === 'shop') {
      setShopCategory('all');
    }
    setCurrentPage(page);
  };

  const handleSelectCategory = (cat: TrendyCategoryId | 'all') => {
    setShopCategory(cat);
    setCurrentPage('shop');
    window.scrollTo({top: 0, behavior: 'smooth'});
  };

  const handleAddToCart = (opts: {
    product: ProductItem;
    size: string;
    colour: string;
    quantity: number;
    measurementsSummary: string;
  }) => {
    const cleanMeas = opts.measurementsSummary.trim();
    const key = `${opts.product.id}-${opts.size}-${opts.colour}-${cleanMeas}`;
    const catMeta = getCategoryMeta(opts.product.category, settings.categories);
    setCartItems((prev) => {
      const existing = prev.find((item) => item.key === key);
      if (existing) {
        return prev.map((item) =>
          item.key === key ? {...item, quantity: item.quantity + opts.quantity} : item,
        );
      }
      return [
        ...prev,
        {
          key,
          productId: opts.product.id,
          nameMarathi: opts.product.nameMr,
          categoryLabel: catMeta.labelMr,
          price: opts.product.discountPrice,
          size: opts.size,
          selectedColour: opts.colour,
          measurementsSummary: cleanMeas,
          quantity: opts.quantity,
        },
      ];
    });
  };

  const handleUpdateQty = (key: string, delta: number) => {
    setCartItems((prev) =>
      prev
        .map((item) =>
          item.key === key ? {...item, quantity: item.quantity + delta} : item,
        )
        .filter((item) => item.quantity > 0),
    );
  };

  const handleRemoveCartItem = (key: string) => {
    setCartItems((prev) => prev.filter((item) => item.key !== key));
  };

  const openAdminAddProduct = () => {
    if (!isAdmin) return;
    setProductToEdit(null);
    setAddProductOpen(true);
  };

  const openAdminEditProduct = (product: ProductItem) => {
    if (!isAdmin) return;
    setProductToEdit(product);
    setAddProductOpen(true);
  };

  const openAdminLogoUpload = () => {
    if (isAdmin) setLogoModalOpen(true);
  };

  const openAdminDriveLinks = () => {
    if (isAdmin) setDriveLinksOpen(true);
  };

  const cartCount = cartItems.reduce((sum, item) => sum + item.quantity, 0);

  return (
    <div className="flex min-h-screen flex-col bg-[#FAF9F6] text-[#0B0B0D]">
      <SplashScreen visible={showSplash} onDismiss={() => setShowSplash(false)} />

      <Header
        currentPage={currentPage}
        onNavigate={handleNavigate}
        cartCount={cartCount}
        wishlistCount={wishlistIds.length}
        onOpenCart={() => setCartOpen(true)}
        onOpenWishlist={() => setWishlistOpen(true)}
      />

      <main className="flex-1">
        {currentPage === 'home' && (
          <HomePage
            onNavigate={handleNavigate}
            onSelectCategory={handleSelectCategory}
            onSelectProduct={setSelectedProduct}
            onOpenSizeChart={() => setSizeChartOpen(true)}
            onOpenAddProduct={openAdminAddProduct}
          />
        )}
        {currentPage === 'shop' && (
          <ProductsPage
            initialCategory={shopCategory}
            onSelectProduct={setSelectedProduct}
            onOpenSizeChart={() => setSizeChartOpen(true)}
            onOpenAddProduct={openAdminAddProduct}
            onEditProduct={openAdminEditProduct}
          />
        )}
        {currentPage === 'pricelist' && (
          <PriceListPage onOpenSizeChart={() => setSizeChartOpen(true)} />
        )}
        {currentPage === 'galleries' && <GalleriesPage />}
        {currentPage === 'orders' && <OrdersPage onNavigate={handleNavigate} />}
        {currentPage === 'account' && (
          <AccountPage
            onNavigate={handleNavigate}
            onOpenAdminLogin={() => setAdminModalOpen(true)}
            onOpenAddProduct={openAdminAddProduct}
            onEditProduct={openAdminEditProduct}
            onOpenDriveLinks={openAdminDriveLinks}
            onOpenLogoUploader={openAdminLogoUpload}
          />
        )}
        {currentPage === 'contact' && (
          <ContactPage onPreviewSplash={() => setShowSplash(true)} />
        )}
      </main>

      <Footer
        onNavigate={handleNavigate}
        onOpenAdminLogin={() => setAdminModalOpen(true)}
        onPreviewSplash={() => setShowSplash(true)}
      />

      <ProductDetailModal
        product={selectedProduct}
        onClose={() => setSelectedProduct(null)}
        onAddToCart={handleAddToCart}
        onOpenSizeChart={() => setSizeChartOpen(true)}
      />

      <SizeChartModal
        open={sizeChartOpen}
        onClose={() => setSizeChartOpen(false)}
      />

      {isAdmin && (
        <>
          <AddProductModal
            open={addProductOpen}
            onClose={() => {
              setAddProductOpen(false);
              setProductToEdit(null);
            }}
            productToEdit={productToEdit}
          />
          <AdminDriveLinksModal
            open={driveLinksOpen}
            onClose={() => setDriveLinksOpen(false)}
          />
          <OwnerLogoModal
            open={logoModalOpen}
            onClose={() => setLogoModalOpen(false)}
            onPreviewSplash={() => setShowSplash(true)}
          />
        </>
      )}

      <AdminLoginModal
        open={adminModalOpen}
        onClose={() => setAdminModalOpen(false)}
        onOpenAddProduct={openAdminAddProduct}
        onOpenLogoUploader={openAdminLogoUpload}
        onOpenDriveLinks={openAdminDriveLinks}
        onOpenAdminConsole={() => handleNavigate('account')}
      />

      <CartDrawer
        open={cartOpen}
        onClose={() => setCartOpen(false)}
        items={cartItems}
        onUpdateQty={handleUpdateQty}
        onRemove={handleRemoveCartItem}
        onClear={() => setCartItems([])}
      />

      <WishlistDrawer
        open={wishlistOpen}
        onClose={() => setWishlistOpen(false)}
        onSelectProduct={setSelectedProduct}
      />

      <OfflineIndicator syncing={hasPendingSync || siteSyncing || syncingOrders} />
    </div>
  );
}

export default function App() {
  return (
    <ErrorBoundary>
      <MotionConfig reducedMotion="user">
        <LanguageProvider>
          <AuthProvider>
            <SiteConfigProvider>
              <CatalogProvider>
                <OrdersProvider>
                  <StoreLinksProvider>
                    <LogoProvider>
                      <WishlistProvider>
                        <StorefrontShell />
                      </WishlistProvider>
                    </LogoProvider>
                  </StoreLinksProvider>
                </OrdersProvider>
              </CatalogProvider>
            </SiteConfigProvider>
          </AuthProvider>
        </LanguageProvider>
      </MotionConfig>
    </ErrorBoundary>
  );
}
