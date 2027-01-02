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
import {
  AlertCircle,
  Flower2,
  Heart,
  Loader2,
  RotateCcw,
  Search,
  SlidersHorizontal,
} from 'lucide-react';
import { toast } from 'sonner';
import { localizeProduct } from './lib/commerce/mockAdapter';
import { applyAvailabilityScenario } from '@/lib/availability';
import { searchProducts } from '@/lib/search';
import { usePageMeta } from '@/lib/seo';
import { getPopulatedCollections } from '@/data/bouquets';
import { HERO_CAMPAIGN, resolveHeroProduct } from '@/config/heroCampaign';
import {
  getInitialProducts,
  getProducts,
  isShopifyConfigured,
} from '@/lib/commerce';
import { useCart } from '@/context/CartContext';
import { useDevScenarios } from '@/context/DevScenarioContext';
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
import AboutPage from '@/components/AboutPage';
import ContactPage from '@/components/ContactPage';
import FaqPage from '@/components/FaqPage';
import WelcomeGiftModal from '@/components/WelcomeGiftModal';
import WelcomeGiftTab from '@/components/WelcomeGiftTab';
import BackToTopButton from '@/components/BackToTopButton';
import { useWelcomeGift } from '@/hooks/useWelcomeGift';
import Footer from '@/components/Footer';

const PRODUCTS_PAGE_SIZE = 6;

const DevScenarioSwitcher = import.meta.env.DEV
  ? React.lazy(() => import('@/components/DevScenarioSwitcher'))
  : null;

export default function App() {
  const { t } = useTranslation();
  const { scenarios, setScenario } = useDevScenarios();
  const [catalog, setCatalog] = useState(() => getInitialProducts());
  const [catalogError, setCatalogError] = useState(false);
  const products = useMemo(() => {
    const localized = catalog.map((product) => localizeProduct(product, t));
    return applyAvailabilityScenario(localized, scenarios.catalog);
  }, [catalog, t, scenarios.catalog]);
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
  const heroProduct = useMemo(
    () => resolveHeroProduct(products, HERO_CAMPAIGN),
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
  const isAboutRoute = Boolean(useMatch('/about'));
  const isContactRoute = Boolean(useMatch('/contact'));
  const isFaqRoute = Boolean(useMatch('/faqs'));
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
  const [visibleCount, setVisibleCount] = useState(PRODUCTS_PAGE_SIZE);
  const [isLoadingMore, setIsLoadingMore] = useState(false);
  const loadMoreRef = React.useRef(null);
  const loadMoreTimerRef = React.useRef(null);
  const collectionTabsRef = React.useRef(null);

  const handleSelectCollection = (collectionId) => {
    setActiveCollection(collectionId);
    const tabsEl = collectionTabsRef.current;
    if (tabsEl) {
      const prefersReducedMotion =
        typeof window !== 'undefined' &&
        window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
      tabsEl.scrollIntoView({
        behavior: prefersReducedMotion ? 'auto' : 'smooth',
        block: 'start',
      });
    }
  };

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
      if (targetId === 'top') {
        window.scrollTo({ top: 0, behavior: 'instant' });
        return;
      }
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
        : isAboutRoute
          ? `${t('about')} — MS Flowers`
          : isContactRoute
            ? `${t('contactPage.navLabel')} — MS Flowers`
            : isFaqRoute
              ? `${t('faqPage.navLabel')} — MS Flowers`
              : `MS Flowers — ${t('studio')}`;

  const pageDescription = selectedProduct
    ? `${selectedProduct.subtitle} — ${selectedProduct.description}`
    : isAboutRoute
      ? t('aboutPage.lead')
      : isContactRoute
        ? t('contactPage.subtitle')
        : isFaqRoute
          ? t('faqPage.subtitle')
          : t('metaDescription');

  usePageMeta({
    title: pageTitle,
    description: pageDescription,
    image: selectedProduct?.featuredImage?.url,
    pathname: location.pathname,
  });

  useEffect(() => {
    setPreview(null);
    setVisibleCount(PRODUCTS_PAGE_SIZE);
    setIsLoadingMore(false);
    if (loadMoreTimerRef.current) {
      window.clearTimeout(loadMoreTimerRef.current);
      loadMoreTimerRef.current = null;
    }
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

  const loadCatalog = React.useCallback(() => {
    setCatalogError(false);
    if (!isShopifyConfigured) {
      setScenario('catalog', 'normal');
      setLoaded(true);
      return;
    }
    setLoaded(false);
    getProducts()
      .then((data) => {
        setCatalog(data);
        setLoaded(true);
      })
      .catch(() => {
        setCatalogError(true);
        setLoaded(true);
      });
  }, [setScenario]);

  useEffect(() => {
    if (!isShopifyConfigured) return;
    let active = true;
    getProducts()
      .then((data) => {
        if (active) {
          setCatalog(data);
          setLoaded(true);
        }
      })
      .catch(() => {
        if (active) {
          setCatalogError(true);
          setLoaded(true);
        }
      });
    return () => {
      active = false;
    };
  }, []);

  const isCatalogLoading = !loaded || scenarios.catalog === 'loading';
  const isCatalogError =
    !isCatalogLoading && (catalogError || scenarios.catalog === 'error');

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

  const visibleProducts = useMemo(
    () => filteredProducts.slice(0, visibleCount),
    [filteredProducts, visibleCount],
  );
  const hasMoreProducts = visibleCount < filteredProducts.length;

  const handleLoadMore = React.useCallback(() => {
    if (isLoadingMore || !hasMoreProducts) return;
    setIsLoadingMore(true);
    loadMoreTimerRef.current = window.setTimeout(() => {
      setVisibleCount((prev) =>
        Math.min(prev + PRODUCTS_PAGE_SIZE, filteredProducts.length),
      );
      setIsLoadingMore(false);
      loadMoreTimerRef.current = null;
    }, 220);
  }, [isLoadingMore, hasMoreProducts, filteredProducts.length]);

  useEffect(() => {
    return () => {
      if (loadMoreTimerRef.current) {
        window.clearTimeout(loadMoreTimerRef.current);
      }
    };
  }, []);

  useEffect(() => {
    if (!isHome || isCatalogLoading || isCatalogError || !hasMoreProducts) {
      return undefined;
    }
    const sentinel = loadMoreRef.current;
    if (!sentinel || typeof IntersectionObserver === 'undefined') {
      return undefined;
    }

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          handleLoadMore();
        }
      },
      { rootMargin: '220px 0px' },
    );

    observer.observe(sentinel);
    return () => observer.disconnect();
  }, [
    isHome,
    isCatalogLoading,
    isCatalogError,
    hasMoreProducts,
    handleLoadMore,
  ]);

  return (
    <div className="flex min-h-dvh flex-col">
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

      <div className="flex-1">
      {route ? (
        <main className="product-route">
          {isCatalogLoading ? (
            <div
              className="page-container min-h-[85dvh] pb-16 pt-16"
              aria-busy="true"
            >
              <div className="product-detail-grid">
                <div className="product-gallery">
                  <div className="product-stage animate-pulse rounded-[10px] bg-studio" />
                  <div className="product-thumbs">
                    {[0, 1, 2].map((i) => (
                      <div
                        key={i}
                        className="aspect-square w-[78px] animate-pulse rounded-lg bg-secondary"
                      />
                    ))}
                  </div>
                </div>
                <div className="product-info space-y-5">
                  <div className="h-5 w-24 animate-pulse rounded-full bg-secondary" />
                  <div className="h-11 w-2/3 animate-pulse rounded-md bg-secondary" />
                  <div className="h-6 w-24 animate-pulse rounded-md bg-secondary" />
                  <div className="h-20 w-full animate-pulse rounded-md bg-secondary/70" />
                  <div className="grid grid-cols-2 gap-3">
                    <div className="h-16 animate-pulse rounded-xl bg-secondary/80" />
                    <div className="h-16 animate-pulse rounded-xl bg-secondary/80" />
                  </div>
                  <div className="h-12 w-full animate-pulse rounded-full bg-secondary" />
                </div>
              </div>
            </div>
          ) : isCatalogError ? (
            <div
              role="alert"
              className="page-container py-24 text-center"
            >
              <AlertCircle
                className="mx-auto h-8 w-8 text-[#A34B3F]"
                strokeWidth={1.4}
              />
              <h1 className="mt-4 font-serif text-3xl font-normal text-foreground">
                {t('states.catalogErrorTitle')}
              </h1>
              <p className="mx-auto mt-2 max-w-[420px] text-sm text-muted-foreground">
                {t('states.catalogErrorDesc')}
              </p>
              <Button variant="outline" className="mt-6" onClick={loadCatalog}>
                <RotateCcw className="h-3.5 w-3.5" />
                {t('states.tryAgain')}
              </Button>
            </div>
          ) : selectedProduct ? (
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
          ) : (
            <div className="page-container py-24 text-center">
              <Flower2
                className="mx-auto h-8 w-8 text-muted-foreground"
                strokeWidth={1.4}
              />
              <h1 className="mt-4 font-serif text-3xl font-normal text-foreground">
                {t('states.productNotFoundTitle')}
              </h1>
              <p className="mx-auto mt-2 max-w-[420px] text-sm text-muted-foreground">
                {t('states.productNotFoundDesc')}
              </p>
              <Button asChild className="mt-6">
                <Link to="/#collection">{t('browse')}</Link>
              </Button>
            </div>
          )}
        </main>
      ) : isTrackRoute ? (
        <OrderTrackingPage products={products} />
      ) : isCartRoute ? (
        <CartPage products={products} />
      ) : isAboutRoute ? (
        <AboutPage />
      ) : isContactRoute ? (
        <ContactPage />
      ) : isFaqRoute ? (
        <FaqPage />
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
            featuredProduct={heroProduct}
            campaign={HERO_CAMPAIGN}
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
                <div
                  ref={collectionTabsRef}
                  className="relative mb-6 scroll-mt-[80px] border-b border-border lg:scroll-mt-[84px]"
                >
                  <div className="no-scrollbar flex touch-pan-x items-center gap-5 overflow-x-auto overflow-y-hidden overscroll-x-contain pr-8 sm:gap-6 sm:pr-0">
                    <button
                      type="button"
                      onClick={() => handleSelectCollection('all')}
                      className={`shrink-0 whitespace-nowrap border-b-2 pb-3 pt-1.5 text-xs font-medium uppercase tracking-[0.12em] transition-colors cursor-pointer ${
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
                        onClick={() => handleSelectCollection(col.id)}
                        className={`shrink-0 whitespace-nowrap border-b-2 pb-3 pt-1.5 text-xs font-medium uppercase tracking-[0.12em] transition-colors cursor-pointer ${
                          activeCollection === col.id
                            ? 'border-foreground text-foreground'
                            : 'border-transparent text-muted-foreground hover:text-foreground'
                        }`}
                      >
                        {col.label}
                      </button>
                    ))}
                  </div>
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-y-0 right-0 w-8 bg-gradient-to-l from-background to-transparent sm:hidden"
                  />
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

              {isCatalogLoading ? (
                <div
                  className="grid min-h-[70dvh] grid-cols-1 gap-x-3.5 gap-y-7 min-[360px]:grid-cols-2 sm:gap-x-6 sm:gap-y-10 lg:grid-cols-3 lg:gap-x-8 lg:gap-y-12"
                  aria-busy="true"
                >
                  {[0, 1, 2, 3, 4, 5].map((i) => (
                    <div key={i} className="flex flex-col">
                      <div className="aspect-[3/4] animate-pulse rounded-[10px] bg-studio" />
                      <div className="mt-3.5 h-5 w-2/3 animate-pulse rounded bg-secondary" />
                      <div className="mt-2 h-4 w-1/3 animate-pulse rounded bg-secondary/70" />
                    </div>
                  ))}
                </div>
              ) : isCatalogError ? (
                <div
                  role="alert"
                  className="rounded-[10px] border border-[#A34B3F]/25 bg-secondary/40 px-5 py-14 text-center"
                >
                  <AlertCircle
                    className="mx-auto h-7 w-7 text-[#A34B3F]"
                    strokeWidth={1.4}
                  />
                  <h3 className="mt-3 font-serif text-2xl font-normal text-foreground">
                    {t('states.catalogErrorTitle')}
                  </h3>
                  <p className="mx-auto mt-1.5 max-w-[400px] text-[13.5px] leading-relaxed text-muted-foreground">
                    {t('states.catalogErrorDesc')}
                  </p>
                  <Button
                    variant="outline"
                    className="mt-5"
                    onClick={loadCatalog}
                  >
                    <RotateCcw className="h-3.5 w-3.5" />
                    {t('states.tryAgain')}
                  </Button>
                </div>
              ) : filteredProducts.length === 0 ? (
                <div className="rounded-[10px] border border-dashed border-border bg-secondary/40 px-5 py-14 text-center">
                  {showWishlistOnly && savedIds.length === 0 ? (
                    <>
                      <Heart
                        className="mx-auto h-7 w-7 text-muted-foreground"
                        strokeWidth={1.4}
                      />
                      <h3 className="mt-3 font-serif text-2xl font-normal text-foreground">
                        {t('states.emptyFavouritesTitle')}
                      </h3>
                      <p className="mx-auto mt-1.5 max-w-[380px] text-[13.5px] leading-relaxed text-muted-foreground">
                        {t('states.emptyFavouritesDesc')}
                      </p>
                      <Button
                        variant="outline"
                        className="mt-5"
                        onClick={() => setShowWishlistOnly(false)}
                      >
                        {t('browse')}
                      </Button>
                    </>
                  ) : searchQuery.trim() ? (
                    <>
                      <Search
                        className="mx-auto h-7 w-7 text-muted-foreground"
                        strokeWidth={1.4}
                      />
                      <h3 className="mt-3 font-serif text-2xl font-normal text-foreground">
                        {t('states.emptySearchTitle', {
                          query: searchQuery.trim(),
                        })}
                      </h3>
                      <p className="mx-auto mt-1.5 max-w-[380px] text-[13.5px] leading-relaxed text-muted-foreground">
                        {t('states.emptySearchDesc')}
                      </p>
                      <div className="mt-5 flex flex-wrap justify-center gap-2.5">
                        <Button
                          variant="outline"
                          onClick={() => setSearchQuery('')}
                        >
                          {t('clear')}
                        </Button>
                        <Button variant="ghost" onClick={resetAllFilters}>
                          {t('browse')}
                        </Button>
                      </div>
                    </>
                  ) : (
                    <>
                      <SlidersHorizontal
                        className="mx-auto h-7 w-7 text-muted-foreground"
                        strokeWidth={1.4}
                      />
                      <h3 className="mt-3 font-serif text-2xl font-normal text-foreground">
                        {t('states.emptyFilterTitle')}
                      </h3>
                      <p className="mx-auto mt-1.5 max-w-[380px] text-[13.5px] leading-relaxed text-muted-foreground">
                        {t('states.emptyFilterDesc')}
                      </p>
                      <Button
                        variant="outline"
                        className="mt-5"
                        onClick={resetAllFilters}
                      >
                        {t('reset')}
                      </Button>
                    </>
                  )}
                </div>
              ) : (
                <>
                  <div className="grid grid-cols-1 gap-x-3.5 gap-y-7 min-[360px]:grid-cols-2 sm:gap-x-6 sm:gap-y-10 lg:grid-cols-3 lg:gap-x-8 lg:gap-y-12">
                    {visibleProducts.map((product) => (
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

                  {filteredProducts.length > PRODUCTS_PAGE_SIZE && (
                    <div
                      ref={loadMoreRef}
                      className="mt-10 flex flex-col items-center gap-3.5 text-center md:mt-14"
                    >
                      <p className="text-[12.5px] tracking-[0.04em] text-muted-foreground">
                        {hasMoreProducts
                          ? t('showingCount', {
                              shown: visibleProducts.length,
                              total: filteredProducts.length,
                            })
                          : t('allShown', {
                              total: filteredProducts.length,
                            })}
                      </p>

                      {hasMoreProducts && (
                        <Button
                          variant="outline"
                          onClick={handleLoadMore}
                          disabled={isLoadingMore}
                          className="min-w-[168px]"
                        >
                          {isLoadingMore ? (
                            <>
                              <Loader2 className="h-3.5 w-3.5 animate-spin" />
                              {t('loadingMore')}
                            </>
                          ) : (
                            t('loadMore')
                          )}
                        </Button>
                      )}
                    </div>
                  )}
                </>
              )}
            </div>
          </section>

          <UnboxingExperience />
          <CareGuide />
          <ServiceTrustStrip />
        </main>
      )}
      </div>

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
      <BackToTopButton
        hidden={cartOpen || searchOpen || welcomeGift.open}
        raisedOnMobile={Boolean(route)}
      />
      {import.meta.env.DEV && DevScenarioSwitcher && (
        <React.Suspense fallback={null}>
          <DevScenarioSwitcher />
        </React.Suspense>
      )}
    </div>
  );
}
