import {
  Link,
  useLocation,
  useMatch,
  useNavigate,
  useNavigationType,
  useSearchParams,
} from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import React, { useEffect, useMemo, useState } from 'react';
import { Flower2 } from 'lucide-react';
import { toast } from 'sonner';
import { localizeProduct } from './lib/commerce/mockAdapter';
import { searchProducts } from '@/lib/search';
import { usePageMeta } from '@/lib/seo';
import { getPopulatedCollections } from '@/data/bouquets';
import {
  getInitialProducts,
  getProducts,
  isShopifyConfigured,
} from '@/lib/commerce';
import { useCart } from '@/context/CartContext';
import { Button } from '@/components/ui/button';
import Navbar from '@/components/Navbar';
import Hero from '@/components/Hero';
import FilterBar from '@/components/FilterBar';
import ProductCard from '@/components/ProductCard';
import ProductPage from '@/components/ProductPage';
import CartDrawer from '@/components/CartDrawer';
import CareGuide from '@/components/CareGuide';
import UnboxingExperience from '@/components/UnboxingExperience';
import ServiceTrustStrip from '@/components/ServiceTrustStrip';
import SearchOverlay from '@/components/SearchOverlay';
import OrderTrackingPage from '@/components/OrderTrackingPage';
import CartPage from '@/components/CartPage';
import WelcomeGiftModal from '@/components/WelcomeGiftModal';
import WelcomeGiftTab from '@/components/WelcomeGiftTab';
import { useWelcomeGift } from '@/hooks/useWelcomeGift';
import Footer from '@/components/Footer';

export default function App() {
  const { t } = useTranslation();
  const [catalog, setCatalog] = useState(() => getInitialProducts());
  const products = useMemo(
    () => catalog.map((product) => localizeProduct(product, t)),
    [catalog, t],
  );
  const [searchParams, setSearchParams] = useSearchParams();
  const [searchOpen, setSearchOpen] = useState(false);

  const activeCollection = searchParams.get('collection') || 'all';
  const activeCategory = searchParams.get('style') || 'all';
  const activeOccasion = searchParams.get('occasion') || 'all';
  const searchQuery = searchParams.get('q') || '';
  const sortBy = searchParams.get('sort') || 'featured';
  const showWishlistOnly = searchParams.get('saved') === '1';

  const updateFilterParams = (patch, { replace = true } = {}) => {
    const next = new URLSearchParams(searchParams);
    Object.entries(patch).forEach(([key, value]) => {
      if (!value || value === 'all' || value === 'featured') {
        next.delete(key);
      } else {
        next.set(key, value);
      }
    });
    setSearchParams(next, { replace });
  };

  const setActiveCollection = (collection) =>
    updateFilterParams({ collection });
  const setActiveCategory = (style) => updateFilterParams({ style });
  const setActiveOccasion = (occasion) => updateFilterParams({ occasion });
  const setSearchQuery = (q) => updateFilterParams({ q: q.trim() ? q : '' });
  const setSortBy = (sort) => updateFilterParams({ sort });
  const setShowWishlistOnly = (enabled) =>
    updateFilterParams({ saved: enabled ? '1' : '' });

  const resetAllFilters = () => {
    setSearchParams({}, { replace: true });
  };

  const populatedCollections = useMemo(
    () => getPopulatedCollections(products),
    [products],
  );

  const [savedIds, setSavedIds] = useState(() => {
    try {
      const raw = window.localStorage.getItem('ms_flowers_saved_v1');
      return raw ? JSON.parse(raw) : [];
    } catch {
      return [];
    }
  });
  const route = useMatch('/products/:handle');
  const isTrackRoute = Boolean(useMatch('/track-order'));
  const isCartRoute = Boolean(useMatch('/cart'));
  const location = useLocation();
  const isHome =
    location.pathname === '/' || location.pathname === '/index.html';
  const navigate = useNavigate();
  const navigation = useNavigationType();
  const selectedProduct = products.find(
    (p) => p.handle === route?.params.handle,
  );
  const [loaded, setLoaded] = useState(() => !isShopifyConfigured);
  const [preview, setPreview] = useState(null);

  const prevRouteRef = React.useRef({
    key: location.key,
    pathname: location.pathname,
    hash: location.hash,
  });

  React.useLayoutEffect(() => {
    const prev = prevRouteRef.current;
    prevRouteRef.current = {
      key: location.key,
      pathname: location.pathname,
      hash: location.hash,
    };

    // Initial mount / page reload: leave native browser scroll restoration untouched.
    if (
      prev.key === location.key &&
      prev.pathname === location.pathname &&
      prev.hash === location.hash
    ) {
      return;
    }

    setPreview(null);

    // Browser Back/Forward (POP): defer to native browser scroll restoration.
    if (navigation === 'POP') {
      return;
    }

    // In-app PUSH / REPLACE navigation: scroll to hash target (after mount if needed) or top of new route.
    if (location.hash) {
      const targetId = location.hash.slice(1);
      const scrollToTarget = () => {
        const section = document.getElementById(targetId);
        if (section) {
          section.scrollIntoView({ behavior: 'instant' });
          return true;
        }
        return false;
      };
      if (!scrollToTarget()) {
        window.requestAnimationFrame(scrollToTarget);
      }
      return;
    }

    if (prev.pathname !== location.pathname) {
      window.scrollTo({ top: 0, behavior: 'instant' });
    }
  }, [location.key, location.pathname, location.hash, navigation]);

  useEffect(() => {
    try {
      window.localStorage.setItem(
        'ms_flowers_saved_v1',
        JSON.stringify(savedIds),
      );
    } catch {
      // Ignore storage quota errors
    }
  }, [savedIds]);

  const pageTitle = selectedProduct
    ? `${selectedProduct.title} — MS Flowers`
    : isTrackRoute
      ? `${t('trackOrder')} — MS Flowers`
      : isCartRoute
        ? `${t('yourBag')} — MS Flowers`
        : `MS Flowers — ${t('studio')}`;

  const pageDescription = selectedProduct
    ? `${selectedProduct.subtitle} — ${selectedProduct.description}`
    : t('metaDescription');

  usePageMeta({
    title: pageTitle,
    description: pageDescription,
    image: selectedProduct?.featuredImage?.url,
    pathname: location.pathname,
  });

  useEffect(() => {
    setPreview(null);
  }, [
    activeCollection,
    activeCategory,
    activeOccasion,
    searchQuery,
    sortBy,
    showWishlistOnly,
  ]);

  useEffect(() => {
    const handleKeyDown = (e) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setSearchOpen((prev) => !prev);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  const handleApplyOverlaySearch = (term) => {
    const cleaned = term.trim();
    const qs = cleaned ? `?q=${encodeURIComponent(cleaned)}` : '';
    navigate(`/${qs}#collection`);
  };

  const {
    addLine,
    isOpen: cartOpen,
    appliedDiscount,
    applyDiscount,
  } = useCart();

  const welcomeGift = useWelcomeGift({
    blocked: cartOpen || searchOpen || isCartRoute,
    hasAppliedWelcomeDiscount: Boolean(appliedDiscount),
  });

  const handleApplyWelcomeOffer = (offer) => {
    applyDiscount(offer);
    welcomeGift.dismiss();
    toast.success(t('welcomeGift.appliedToast', { code: offer.code }));
  };

  useEffect(() => {
    if (!isShopifyConfigured) return;
    let active = true;
    getProducts().then((data) => {
      if (active) {
        setCatalog(data);
        setLoaded(true);
      }
    });
    return () => {
      active = false;
    };
  }, []);

  const inspect = (product) =>
    navigate('/products/' + encodeURIComponent(product.handle));

  const handleToggleSave = (id) => {
    const exists = savedIds.includes(id);
    setSavedIds(
      exists ? savedIds.filter((item) => item !== id) : [...savedIds, id],
    );
    toast(exists ? t('removed') : t('addedFavorite'));
  };

  const filteredProducts = useMemo(() => {
    const searched = searchQuery.trim()
      ? searchProducts(products, searchQuery)
      : products;
    let list = searched.filter((p) => {
      if (showWishlistOnly && !savedIds.includes(p.id)) return false;
      if (
        activeCollection !== 'all' &&
        (p.collection || 'the-bouquets') !== activeCollection
      )
        return false;
      if (activeCategory !== 'all' && p.category !== activeCategory)
        return false;
      if (
        activeOccasion !== 'all' &&
        !p.occasionIds?.includes(activeOccasion)
      )
        return false;
      return true;
    });

    if (sortBy === 'price-asc') {
      list = [...list].sort(
        (a, b) =>
          Number(a.priceRange.minVariantPrice.amount) -
          Number(b.priceRange.minVariantPrice.amount),
      );
    } else if (sortBy === 'price-desc') {
      list = [...list].sort(
        (a, b) =>
          Number(b.priceRange.minVariantPrice.amount) -
          Number(a.priceRange.minVariantPrice.amount),
      );
    }

    return list;
  }, [
    products,
    activeCollection,
    activeCategory,
    activeOccasion,
    searchQuery,
    sortBy,
    showWishlistOnly,
    savedIds,
  ]);

  return (
    <>
      <Navbar
        wishlistCount={savedIds.length}
        showWishlistOnly={showWishlistOnly}
        onToggleWishlistFilter={() => {
          const next = new URLSearchParams(isHome ? searchParams : '');
          if (showWishlistOnly) next.delete('saved');
          else next.set('saved', '1');
          const qs = next.toString();
          navigate(`/${qs ? `?${qs}` : ''}#collection`);
        }}
        onOpenSearch={() => setSearchOpen(true)}
      />

      {route ? (
        <main className="product-route">
          {selectedProduct ? (
            <ProductPage
              key={selectedProduct.id}
              product={selectedProduct}
              isSaved={savedIds.includes(selectedProduct.id)}
              savedIds={savedIds}
              onToggleSave={handleToggleSave}
              onAddToCart={addLine}
              related={products
                .filter((p) => p.id !== selectedProduct.id)
                .sort(
                  (a, b) =>
                    Number(b.category === selectedProduct.category) -
                    Number(a.category === selectedProduct.category),
                )
                .slice(0, 4)}
            />
          ) : !loaded ? (
            <div
              className="page-container min-h-[85dvh] pb-16 pt-16"
              aria-busy="true"
            >
              <div className="product-detail-grid">
                <div className="product-gallery">
                  <div className="product-stage rounded-[10px] bg-studio" />
                </div>
                <div className="product-info space-y-5">
                  <div className="h-5 w-24 rounded-full bg-secondary" />
                  <div className="h-11 w-2/3 rounded-md bg-secondary" />
                  <div className="h-6 w-20 rounded-md bg-secondary" />
                  <div className="h-20 w-full rounded-md bg-secondary/70" />
                  <div className="h-12 w-full rounded-full bg-secondary" />
                </div>
              </div>
            </div>
          ) : (
            <div className="py-24 text-center">
              <h1 className="mb-5 font-serif text-4xl">{t('noResults')}</h1>
              <Button asChild>
                <Link to="/#collection">{t('browse')}</Link>
              </Button>
            </div>
          )}
        </main>
      ) : isTrackRoute ? (
        <OrderTrackingPage products={products} />
      ) : isCartRoute ? (
        <CartPage products={products} />
      ) : !isHome ? (
        <main className="page-container py-24 text-center">
          <Flower2 className="mx-auto h-10 w-10 text-muted-foreground" />
          <h1 className="mt-4 font-serif text-4xl font-medium">
            {t('pageNotFound')}
          </h1>
          <p className="mt-2 text-sm text-muted-foreground">
            {t('pageNotFoundHint')}
          </p>
          <Button asChild className="mt-6">
            <Link to="/#collection">{t('browse')}</Link>
          </Button>
        </main>
      ) : (
        <main>
          <Hero
            featuredProduct={products[0]}
            productCount={products.length || 6}
            angle={preview?.source === 'hero' ? preview.angle : undefined}
            onAngleChange={(angle) => setPreview({ source: 'hero', angle })}
            onInspectFeatured={inspect}
          />

          <section
            id="collection"
            className="scroll-mt-[72px] py-9 md:py-16 lg:py-20"
          >
            <div className="page-container">
              <div className="mb-5 flex flex-col justify-between gap-2 md:mb-8 md:flex-row md:items-end md:gap-3">
                <div>
                  <div className="mb-1 text-[11px] font-medium uppercase tracking-[0.16em] text-terracotta">
                    {showWishlistOnly ? t('favorites') : t('studioCollection')}
                  </div>
                  <h2 className="font-serif text-[28px] font-normal leading-[1.15] tracking-[-0.01em] md:text-[38px]">
                    {showWishlistOnly ? t('yourSaved') : t('seasonal')}
                  </h2>
                </div>
                <p className="hidden max-w-[420px] text-[13px] leading-relaxed text-muted-foreground md:block">
                  {t('hint')}
                </p>
              </div>

              {populatedCollections.length > 1 && (
                <div className="no-scrollbar mb-6 flex items-center gap-6 overflow-x-auto border-b border-border">
                  <button
                    type="button"
                    onClick={() => setActiveCollection('all')}
                    className={`-mb-px shrink-0 whitespace-nowrap border-b-2 pb-3 pt-1.5 text-xs font-medium uppercase tracking-[0.12em] transition-colors cursor-pointer ${
                      activeCollection === 'all'
                        ? 'border-foreground text-foreground'
                        : 'border-transparent text-muted-foreground hover:text-foreground'
                    }`}
                  >
                    {t('all')}
                  </button>
                  {populatedCollections.map((col) => (
                    <button
                      key={col.id}
                      type="button"
                      onClick={() => setActiveCollection(col.id)}
                      className={`-mb-px shrink-0 whitespace-nowrap border-b-2 pb-3 pt-1.5 text-xs font-medium uppercase tracking-[0.12em] transition-colors cursor-pointer ${
                        activeCollection === col.id
                          ? 'border-foreground text-foreground'
                          : 'border-transparent text-muted-foreground hover:text-foreground'
                      }`}
                    >
                      {col.label}
                    </button>
                  ))}
                </div>
              )}

              <FilterBar
                resultCount={filteredProducts.length}
                activeCategory={activeCategory}
                onCategoryChange={setActiveCategory}
                activeOccasion={activeOccasion}
                onOccasionChange={setActiveOccasion}
                searchQuery={searchQuery}
                onSearchChange={setSearchQuery}
                showWishlistOnly={showWishlistOnly}
                onClearWishlist={() => setShowWishlistOnly(false)}
                sortBy={sortBy}
                onSortChange={setSortBy}
                onResetAll={resetAllFilters}
              />

              {!loaded ? (
                <div
                  className="grid min-h-[70dvh] grid-cols-1 gap-x-3.5 gap-y-7 min-[360px]:grid-cols-2 sm:gap-x-6 sm:gap-y-10 lg:grid-cols-3 lg:gap-x-8 lg:gap-y-12"
                  aria-busy="true"
                >
                  {[0, 1, 2, 3, 4, 5].map((i) => (
                    <div key={i} className="flex flex-col">
                      <div className="aspect-[3/4] rounded-[10px] bg-studio" />
                      <div className="mt-3.5 h-6 w-2/3 rounded bg-secondary" />
                      <div className="mt-2 h-4 w-1/2 rounded bg-secondary/70" />
                    </div>
                  ))}
                </div>
              ) : filteredProducts.length === 0 ? (
                <div className="rounded-[10px] border border-dashed border-border bg-secondary/40 px-5 py-14 text-center">
                  <Flower2
                    className="mx-auto h-7 w-7 text-muted-foreground"
                    strokeWidth={1.5}
                  />
                  <h3 className="mt-3 font-serif text-2xl font-normal">
                    {t('noResults')}
                  </h3>
                  <p className="mt-1 text-[13px] text-muted-foreground">
                    {t('tryAgain')}
                  </p>
                  <Button
                    variant="outline"
                    className="mt-5"
                    onClick={resetAllFilters}
                  >
                    {t('reset')}
                  </Button>
                </div>
              ) : (
                <div className="grid grid-cols-1 gap-x-3.5 gap-y-7 min-[360px]:grid-cols-2 sm:gap-x-6 sm:gap-y-10 lg:grid-cols-3 lg:gap-x-8 lg:gap-y-12">
                  {filteredProducts.map((product) => (
                    <ProductCard
                      key={product.id}
                      product={product}
                      isSaved={savedIds.includes(product.id)}
                      onToggleSave={handleToggleSave}
                      onQuickAdd={(p) =>
                        addLine({ product: p, variant: p.variants[0] })
                      }
                      activeAngle={
                        preview?.source === product.id
                          ? preview.angle
                          : undefined
                      }
                      onAngleChange={(angle) =>
                        setPreview({ source: product.id, angle })
                      }
                    />
                  ))}
                </div>
              )}
            </div>
          </section>

          <UnboxingExperience />
          <CareGuide />
          <ServiceTrustStrip />
        </main>
      )}

      <Footer />
      <CartDrawer products={products} />
      <SearchOverlay
        open={searchOpen}
        onOpenChange={setSearchOpen}
        products={products}
        onApplySearch={handleApplyOverlaySearch}
      />
      <WelcomeGiftModal
        open={welcomeGift.open}
        onOpenChange={welcomeGift.setOpen}
        claimedOffer={welcomeGift.claimedOffer}
        submitting={welcomeGift.submitting}
        errorCode={welcomeGift.errorCode}
        onClearError={welcomeGift.clearError}
        onSubmitEmail={welcomeGift.submitEmail}
        onApplyOffer={handleApplyWelcomeOffer}
        onDismiss={welcomeGift.dismiss}
      />
      <WelcomeGiftTab
        visible={welcomeGift.showFloatingTab && !route && !isTrackRoute}
        onClick={welcomeGift.openManually}
      />
    </>
  );
}
