import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';

import { Link } from 'react-router';
import gsap from 'gsap';

import { GlassElement } from '../components/GlassElement/GlassElement';
import RippleGrid from '../components/RippleGrid';
import Categories from '../components/Categories';
import { Skeleton } from '../components/skeleton';
import { CategorySkeleton } from '../components/CategorySkeleton';

import dotIcon from '../assets/images/icons/redDot.svg';
import arrow from '../assets/images/icons/arrow.svg';
import rightArrow from '../assets/images/icons/right-arrow.svg';

// --------------------------------------------------
// Constants
// --------------------------------------------------

const PAGE_SIZE = 9;
const CACHE_KEY = 'gumroadProducts';
const CACHE_DURATION = 5 * 60 * 1000;

const API_URL = 'https://api.gumroad.com/v2';

// --------------------------------------------------
// Helpers
// --------------------------------------------------

const getCachedProducts = () => {
  try {
    const cached = sessionStorage.getItem(CACHE_KEY);

    if (!cached) return null;

    const parsed = JSON.parse(cached);

    if (
      !parsed ||
      !Array.isArray(parsed.products) ||
      !parsed.variantsMap ||
      !Array.isArray(parsed.categories)
    ) {
      sessionStorage.removeItem(CACHE_KEY);
      return null;
    }

    const isExpired = !parsed.cachedAt || Date.now() - parsed.cachedAt > CACHE_DURATION;

    if (isExpired) {
      sessionStorage.removeItem(CACHE_KEY);
      return null;
    }

    return parsed;
  } catch {
    sessionStorage.removeItem(CACHE_KEY);
    return null;
  }
};

const fetchJSON = async (url, options = {}) => {
  const response = await fetch(url, options);

  if (!response.ok) {
    throw new Error(`Request failed: ${response.status}`);
  }

  const data = await response.json();

  if (!data.success) {
    throw new Error(data.message || 'Gumroad API request failed');
  }

  return data;
};

const getProductVariants = async (productId, accessToken, signal) => {
  try {
    const categoriesData = await fetchJSON(
      `${API_URL}/products/${productId}/variant_categories?access_token=${encodeURIComponent(accessToken)}`,
      { signal }
    );

    const categories = categoriesData.variant_categories || [];

    const variantsResults = await Promise.all(
      categories.map(async (category) => {
        try {
          const variantsData = await fetchJSON(
            `${API_URL}/products/${productId}/variant_categories/${encodeURIComponent(category.id)}/variants?access_token=${encodeURIComponent(accessToken)}`,
            { signal }
          );

          return (variantsData.variants || []).map((variant) => variant.name);
        } catch (error) {
          if (error.name === 'AbortError') throw error;

          console.error(`Failed to fetch variants for product ${productId}:`, error);

          return [];
        }
      })
    );

    return variantsResults.flat();
  } catch (error) {
    if (error.name === 'AbortError') throw error;

    console.error(`Failed to fetch categories for product ${productId}:`, error);

    return [];
  }
};

// --------------------------------------------------
// Lazy Image Component
// --------------------------------------------------

function LazyImage({ src, alt }) {
  const imageRef = useRef(null);

  const [isVisible, setIsVisible] = useState(false);
  const [hasError, setHasError] = useState(false);

  useEffect(() => {
    const element = imageRef.current;

    if (!element || !src) return;

    if (!('IntersectionObserver' in window)) {
      setIsVisible(true);
      return;
    }

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setIsVisible(true);
          observer.disconnect();
        }
      },
      {
        rootMargin: '150px',
        threshold: 0.01,
      }
    );

    observer.observe(element);

    return () => observer.disconnect();
  }, [src]);

  return (
    <div
      ref={imageRef}
      className="absolute inset-0 h-full w-full overflow-hidden rounded-[48px] bg-neutral-800"
    >
      {isVisible && src && !hasError && (
        <img
          src={src}
          alt={alt || 'Product preview'}
          loading="lazy"
          decoding="async"
          onError={() => setHasError(true)}
          className="h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-105"
        />
      )}

      {(!src || hasError) && (
        <div
          className="flex h-full w-full items-center justify-center bg-white/[0.03]"
          aria-label="Image unavailable"
        >
          <span className="font-Neue-Montreal-Medium text-sm text-white/30">
            Preview unavailable
          </span>
        </div>
      )}
    </div>
  );
}

// --------------------------------------------------
// Product Skeleton
// --------------------------------------------------

function ProductSkeleton() {
  return (
    <div className="relative h-[320px] w-full overflow-hidden rounded-[36px] bg-neutral-800 p-2 sm:h-[350px] sm:rounded-[48px]">
      <div className="absolute inset-x-2 bottom-2">
        <div className="h-[100px] w-full rounded-[30px] bg-white/10 p-4 backdrop-blur-md sm:rounded-[38px]">
          <Skeleton className="h-6 w-2/3 rounded-3xl" />

          <div className="mt-4 flex items-center justify-between">
            <Skeleton className="h-5 w-20 rounded-3xl" />
            <Skeleton className="h-10 w-[95px] rounded-3xl" />
          </div>
        </div>
      </div>
    </div>
  );
}

// --------------------------------------------------
// Empty State
// --------------------------------------------------

function EmptyState({ searchTerm, onReset }) {
  return (
    <div className="col-span-full flex min-h-[300px] w-full flex-col items-center justify-center gap-4 rounded-[36px] border border-white/10 bg-white/[0.02] px-5 py-16 text-center">
      <div className="flex h-16 w-16 items-center justify-center rounded-full bg-white/5">
        <svg
          xmlns="http://www.w3.org/2000/svg"
          width="28"
          height="28"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.5"
          className="text-white/50"
        >
          <circle cx="11" cy="11" r="7" />
          <path d="m20 20-4-4" />
        </svg>
      </div>

      <div className="space-y-2">
        <h2 className="font-Neue-Montreal-Bold text-xl text-white sm:text-2xl">
          No Products Found
        </h2>

        <p className="max-w-sm font-Neue-Montreal-Medium text-sm leading-6 text-secondery">
          {searchTerm
            ? `We couldn't find any products matching "${searchTerm}". Try another search term.`
            : 'There are no products available in this category.'}
        </p>
      </div>

      <button
        type="button"
        onClick={onReset}
        className="mt-2 rounded-full bg-white px-6 py-3 font-Neue-Montreal-Bold text-sm text-[#262626] transition hover:bg-white/80"
      >
        Explore All Products
      </button>
    </div>
  );
}

// --------------------------------------------------
// Pagination
// --------------------------------------------------

function Pagination({ currentPage, pageCount, onPageChange }) {
  if (pageCount <= 1) return null;

  const visiblePages = Array.from({ length: pageCount }, (_, index) => index + 1);

  return (
    <nav
      className="mt-12 flex items-center justify-center gap-2 pb-10"
      aria-label="Product pagination"
    >
      <button
        type="button"
        disabled={currentPage === 1}
        onClick={() => onPageChange(currentPage - 1)}
        aria-label="Previous page"
        className="glassBtn flex h-10 w-10 items-center justify-center rounded-xl transition disabled:cursor-not-allowed disabled:opacity-30"
      >
        <img src={arrow} alt="" className="h-4 w-4" />
      </button>

      {visiblePages.map((page) => (
        <button
          key={page}
          type="button"
          onClick={() => onPageChange(page)}
          aria-label={`Page ${page}`}
          aria-current={currentPage === page ? 'page' : undefined}
          className={`glassBtn flex h-10 w-10 items-center justify-center rounded-xl font-Neue-Montreal-Medium text-sm transition ${
            currentPage === page ? 'bg-white text-[#262626]' : 'text-white hover:bg-white/10'
          }`}
        >
          {page}
        </button>
      ))}

      <button
        type="button"
        disabled={currentPage === pageCount}
        onClick={() => onPageChange(currentPage + 1)}
        aria-label="Next page"
        className="glassBtn flex h-10 w-10 items-center justify-center rounded-xl transition disabled:cursor-not-allowed disabled:opacity-30"
      >
        <img src={arrow} alt="" className="h-4 w-4 rotate-180" />
      </button>
    </nav>
  );
}

// --------------------------------------------------
// Product Card
// --------------------------------------------------

function ProductCard({ product, variants }) {
  return (
    <Link
      to={`/product/${product.id}`}
      state={{
        product,
        variants: variants || [],
      }}
      className="group relative block h-[320px] w-full overflow-hidden rounded-[36px] outline-none transition-transform duration-500 hover:-translate-y-1 focus-visible:ring-2 focus-visible:ring-white sm:h-[350px] sm:rounded-[48px]"
      aria-label={`View ${product.name}`}
    >
      <LazyImage src={product.preview_url} alt={product.name} />

      <div className="absolute inset-x-2 bottom-2 z-10">
        <GlassElement
          width="100%"
          height="100px"
          radius={32}
          depth={10}
          blur={4}
          chromaticAberration={3}
        >
          <div className="flex h-full flex-col justify-center px-4 py-3 sm:px-[21px] sm:py-[14px]">
            <h2 className="line-clamp-1 font-Neue-Montreal-Bold text-lg text-white sm:text-2xl">
              {product.name}
            </h2>

            <div className="mt-2 flex items-center justify-between gap-3">
              <p className="min-w-0 truncate font-Neue-Montreal-Bold text-base text-white sm:text-lg">
                {product.price}

                <span className="ml-2 font-Neue-Montreal-Regular text-xs text-white/50 sm:text-sm">
                  USD
                </span>
              </p>

              <span className="flex h-9 shrink-0 items-center justify-center gap-2 rounded-full bg-white px-4 font-Neue-Montreal-Bold text-xs text-[#262626] transition-colors group-hover:bg-white/80 sm:h-10 sm:px-5 sm:text-sm">
                <img src={dotIcon} alt="" className="h-2 w-2" />
                PRICE
              </span>
            </div>
          </div>
        </GlassElement>
      </div>
    </Link>
  );
}

// --------------------------------------------------
// Main Products Component
// --------------------------------------------------

export default function Products() {
  const accessToken = process.env.REACT_APP_ACCESS_TOKEN;

  // Data
  const [allProducts, setAllProducts] = useState([]);
  const [variantsMap, setVariantsMap] = useState({});
  const [categories, setCategories] = useState(['Discover']);

  // Filters
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('Discover');

  // Pagination
  const [currentPage, setCurrentPage] = useState(1);

  // Request state
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');

  // Animation
  const productRefs = useRef([]);

  // ------------------------------------------------
  // Fetch Products
  // ------------------------------------------------

  const loadProducts = useCallback(
    async (signal) => {
      if (!accessToken) {
        throw new Error('Gumroad access token is not configured.');
      }

      const cached = getCachedProducts();

      if (cached) {
        setAllProducts(cached.products);
        setVariantsMap(cached.variantsMap);
        setCategories(cached.categories);
        setIsLoading(false);
        return;
      }

      const productsData = await fetchJSON(`${API_URL}/products`, {
        headers: {
          Authorization: `Bearer ${accessToken}`,
        },
        signal,
      });

      const fetchedProducts = productsData.products || [];

      const variantsResults = await Promise.all(
        fetchedProducts.map(async (product) => {
          const variants = await getProductVariants(product.id, accessToken, signal);

          return [product.id, variants];
        })
      );

      if (signal.aborted) return;

      const newVariantsMap = Object.fromEntries(variantsResults);

      const allVariantTitles = new Set();

      Object.values(newVariantsMap).forEach((variants) => {
        variants.forEach((variant) => {
          allVariantTitles.add(variant);
        });
      });

      const newCategories = ['Discover', ...Array.from(allVariantTitles)];

      setAllProducts(fetchedProducts);
      setVariantsMap(newVariantsMap);
      setCategories(newCategories);

      try {
        sessionStorage.setItem(
          CACHE_KEY,
          JSON.stringify({
            products: fetchedProducts,
            variantsMap: newVariantsMap,
            categories: newCategories,
            cachedAt: Date.now(),
          })
        );
      } catch (cacheError) {
        console.warn('Product cache could not be saved:', cacheError);
      }
    },
    [accessToken]
  );

  useEffect(() => {
    const controller = new AbortController();

    const initialize = async () => {
      setIsLoading(true);
      setError('');

      try {
        await loadProducts(controller.signal);
      } catch (err) {
        if (err.name === 'AbortError') return;

        console.error('Products loading error:', err);

        setError('Unable to load products. Please try again.');
      } finally {
        if (!controller.signal.aborted) {
          setIsLoading(false);
        }
      }
    };

    initialize();

    return () => controller.abort();
  }, [loadProducts]);

  // ------------------------------------------------
  // Filtering
  // ------------------------------------------------

  const filteredProducts = useMemo(() => {
    const normalizedSearch = searchTerm.trim().toLowerCase();

    return allProducts.filter((product) => {
      const matchesSearch = (product.name || '').toLowerCase().includes(normalizedSearch);

      const productVariants = variantsMap[product.id] || [];

      const matchesCategory =
        selectedCategory === 'Discover' || productVariants.includes(selectedCategory);

      return matchesSearch && matchesCategory;
    });
  }, [allProducts, variantsMap, searchTerm, selectedCategory]);

  // ------------------------------------------------
  // Pagination Logic
  // ------------------------------------------------

  const pageCount = Math.ceil(filteredProducts.length / PAGE_SIZE);

  const safePage = Math.min(currentPage, Math.max(pageCount, 1));

  const paginatedProducts = useMemo(() => {
    const startIndex = (safePage - 1) * PAGE_SIZE;

    return filteredProducts.slice(startIndex, startIndex + PAGE_SIZE);
  }, [filteredProducts, safePage]);

  useEffect(() => {
    setCurrentPage(1);
  }, [searchTerm, selectedCategory]);

  const handlePageChange = useCallback(
    (page) => {
      setCurrentPage(Math.max(1, Math.min(page, pageCount)));

      window.scrollTo({
        top: 0,
        behavior: 'smooth',
      });
    },
    [pageCount]
  );

  // ------------------------------------------------
  // Category Filter
  // ------------------------------------------------

  const filterProductsHandler = useCallback((category) => {
    setSelectedCategory(category);
    setCurrentPage(1);
  }, []);

  // ------------------------------------------------
  // Reset Filters
  // ------------------------------------------------

  const resetFilters = useCallback(() => {
    setSearchTerm('');
    setSelectedCategory('Discover');
    setCurrentPage(1);
  }, []);

  // ------------------------------------------------
  // GSAP Animation
  // ------------------------------------------------

  useLayoutEffect(() => {
    if (isLoading || paginatedProducts.length === 0) {
      return;
    }

    const elements = productRefs.current.filter(Boolean);

    if (!elements.length) return;

    const context = gsap.context(() => {
      gsap.fromTo(
        elements,
        {
          opacity: 0,
          y: 20,
        },
        {
          opacity: 1,
          y: 0,
          duration: 0.5,
          stagger: 0.08,
          ease: 'power2.out',
          clearProps: 'all',
        }
      );
    });

    return () => context.revert();
  }, [paginatedProducts, isLoading]);

  // ------------------------------------------------
  // Render
  // ------------------------------------------------

  return (
    <>
      {/* Background */}

      <div className="pointer-events-none absolute inset-x-0 top-0 -z-10 h-full" aria-hidden="true">
        <RippleGrid />
      </div>

      <main className="container relative z-10 overflow-hidden">
        {/* Header */}

        <section className="mt-24 flex flex-col items-center justify-center gap-5 px-3 text-center sm:mt-28">
          <h1 className="font-Neue-Montreal-Bold text-3xl uppercase tracking-3pct text-white sm:text-5xl lg:text-6xl xl:text-7xl">
            Discover the World’s Top 3D
          </h1>

          <p className="max-w-xs font-Neue-Montreal-Medium text-xs leading-6 tracking-3pct text-secondery sm:max-w-2xl sm:text-base xl:text-lg">
            The opportunity to work with us is open — just drop your work email to take the first
            step toward joining a creative and passionate team.
          </p>
        </section>

        {/* Search & Categories */}

        <section className="mt-12 flex flex-col items-stretch gap-6 sm:mt-20 lg:flex-row lg:items-center lg:gap-7">
          {/* Search */}

          <div className="relative w-full lg:max-w-3xl">
            <input
              type="search"
              value={searchTerm}
              onChange={(event) => setSearchTerm(event.target.value)}
              placeholder="Search products..."
              aria-label="Search products"
              className="glassCard h-[48px] w-full rounded-3xl p-3 pl-12 pr-5 font-Neue-Montreal-Medium text-sm text-white placeholder:text-white/40 focus:outline-none focus:ring-2 focus:ring-white/20 sm:h-[52px]"
            />

            <img
              src={rightArrow}
              alt=""
              aria-hidden="true"
              className="pointer-events-none absolute left-5 top-1/2 h-4 w-4 -translate-y-1/2 opacity-60"
            />
          </div>

          {/* Categories */}

          <div className="w-full min-w-0 lg:flex-1">
            {isLoading ? (
              <CategorySkeleton count={4} />
            ) : (
              <Categories categories={categories} filterProducts={filterProductsHandler} />
            )}
          </div>
        </section>

        {/* Active Filters */}

        {!isLoading && (searchTerm || selectedCategory !== 'Discover') && (
          <div className="mt-6 flex flex-wrap items-center justify-between gap-3">
            <p className="font-Neue-Montreal-Medium text-sm text-white/60">
              {filteredProducts.length} products found
            </p>

            <button
              type="button"
              onClick={resetFilters}
              className="font-Neue-Montreal-Medium text-xs text-white/70 underline underline-offset-4 transition hover:text-white"
            >
              Clear all filters
            </button>
          </div>
        )}

        {/* Error State */}

        {!isLoading && error && (
          <div className="mt-12 flex flex-col items-center gap-4 rounded-3xl border border-red-400/20 bg-red-400/5 px-5 py-12 text-center">
            <h2 className="font-Neue-Montreal-Bold text-xl text-white">Something went wrong</h2>

            <p className="font-Neue-Montreal-Medium text-sm text-white/50">{error}</p>

            <button
              type="button"
              onClick={() => window.location.reload()}
              className="rounded-full bg-white px-6 py-3 font-Neue-Montreal-Bold text-sm text-[#262626] transition hover:bg-white/80"
            >
              Try Again
            </button>
          </div>
        )}

        {/* Products Grid */}

        {!error && (
          <section className="relative z-10 mt-10" aria-label="All products">
            <div className="grid w-full grid-cols-1 gap-5 sm:grid-cols-2 sm:gap-6 xl:grid-cols-3 xl:gap-8">
              {isLoading ? (
                Array.from({ length: PAGE_SIZE }).map((_, index) => <ProductSkeleton key={index} />)
              ) : filteredProducts.length === 0 ? (
                <EmptyState searchTerm={searchTerm} onReset={resetFilters} />
              ) : (
                paginatedProducts.map((product, index) => (
                  <div
                    key={product.id}
                    ref={(element) => {
                      productRefs.current[index] = element;
                    }}
                  >
                    <ProductCard product={product} variants={variantsMap[product.id]} />
                  </div>
                ))
              )}
            </div>
          </section>
        )}

        {/* Pagination */}

        {!isLoading && !error && (
          <Pagination
            currentPage={safePage}
            pageCount={pageCount}
            onPageChange={handlePageChange}
          />
        )}
      </main>
    </>
  );
}
